import express from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const app = express();

const PORT = Number(process.env.PORT || 4000);
const ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "devsecret";

app.use(cors({ origin: [ORIGIN], credentials: true }));
app.use(helmet());
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: [ORIGIN], credentials: true } });

type JWTPayload = { sub: string; username: string };

function auth(req: any, res: any, next: any) {
  const hdr = req.headers.authorization || "";
  const token = hdr.startsWith("Bearer ") ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ error: "unauthorized" });
  try {
    req.user = jwt.verify(token, JWT_ACCESS_SECRET) as JWTPayload;
    next();
  } catch {
    return res.status(401).json({ error: "invalid token" });
  }
}

// Health
app.get("/health", (_req, res) => res.json({ ok: true }));

// --- Auth ---
app.post("/auth/register", async (req, res) => {
  const { email, username, password } = req.body || {};
  if (!email || !username || !password) return res.status(400).json({ error: "missing" });
  const hash = await bcrypt.hash(password, 12);
  try {
    const user = await prisma.user.create({ data: { email, username, passwordHash: hash } });
    return res.json({ ok: true, userId: user.id });
  } catch (e: any) {
    return res.status(400).json({ error: "email_or_username_taken" });
  }
});

app.post("/auth/login", async (req, res) => {
  const { emailOrUsername, password } = req.body || {};
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: emailOrUsername }, { username: emailOrUsername }] }
  });
  if (!user) return res.status(401).json({ error: "invalid_credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "invalid_credentials" });
  const access = jwt.sign({ sub: user.id, username: user.username }, JWT_ACCESS_SECRET, { expiresIn: "1d" });
  return res.json({ accessToken: access, user: { id: user.id, username: user.username } });
});

// --- Posts ---
app.post("/posts", auth, async (req, res) => {
  const { imageUrl, caption } = req.body || {};
  if (!imageUrl) return res.status(400).json({ error: "image_required" });
  const post = await prisma.post.create({ data: { authorId: req.user.sub, imageUrl, caption } });
  res.json(post);
});

app.get("/feed", auth, async (_req, res) => {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { id: true, username: true, avatarUrl: true } } },
    take: 30
  });
  res.json(posts);
});

// --- Conversations ---
app.get("/conversations", auth, async (req, res) => {
  const me = req.user.sub;
  const convos = await prisma.conversation.findMany({
    where: { OR: [{ userAId: me }, { userBId: me }] },
    orderBy: { id: "desc" }
  });
  res.json(convos);
});

// --- Socket.IO ---
io.use((socket, next) => {
  const token = (socket.handshake.auth as any)?.token;
  try {
    const payload = jwt.verify(token, JWT_ACCESS_SECRET) as JWTPayload;
    (socket as any).user = payload;
    next();
  } catch {
    next(new Error("unauthorized"));
  }
});

io.on("connection", (socket) => {
  const me = (socket as any).user.sub as string;
  socket.join(me);

  socket.on("message:send", async (data: { to: string; body?: string; imageUrl?: string }) => {
    const { to, body, imageUrl } = data;
    const ids = [me, to].sort();
    let convo = await prisma.conversation.findFirst({ where: { userAId: ids[0], userBId: ids[1] } });
    if (!convo) {
      convo = await prisma.conversation.create({ data: { userAId: ids[0], userBId: ids[1] } });
    }
    const msg = await prisma.message.create({
      data: { conversationId: convo.id, senderId: me, recipientId: to, body, imageUrl }
    });
    io.to(to).emit("message:new", { conversationId: convo.id, message: msg });
    io.to(me).emit("message:new", { conversationId: convo.id, message: msg });
  });

  socket.on("typing:start", (to: string) => io.to(to).emit("typing", { from: me, isTyping: true }));
  socket.on("typing:stop", (to: string) => io.to(to).emit("typing", { from: me, isTyping: false }));
});

server.listen(PORT, () => console.log(`API listening on :${PORT}`));
