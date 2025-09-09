"use client";
import { useEffect, useRef, useState } from "react";
import { makeSocket } from "@/lib/socket";

export default function Messages() {
  const [to, setTo] = useState("");
  const [txt, setTxt] = useState("");
  const [log, setLog] = useState<any[]>([]);
  const sockRef = useRef<any>(null);

  useEffect(() => {
    const s = makeSocket();
    sockRef.current = s;
    s.on("message:new", (payload:any) => setLog(prev => [...prev, payload]));
    return () => s.disconnect();
  }, []);

  const send = () => {
    if (!to || !txt) return;
    sockRef.current.emit("message:send", { to, body: txt });
    setTxt("");
  };

  return (
    <div className="max-w-lg mx-auto p-4 space-y-3">
      <input className="border p-2 w-full" placeholder="Recipient userId" value={to} onChange={e=>setTo(e.target.value)} />
      <div className="border rounded h-72 overflow-auto p-2 bg-white">
        {log.map((m,i)=>(<div key={i} className="py-1 text-sm">{m.message.senderId.slice(0,4)}: {m.message.body}</div>))}
      </div>
      <div className="flex gap-2">
        <input className="border flex-1 p-2" value={txt} onChange={e=>setTxt(e.target.value)} placeholder="Type..." />
        <button onClick={send} className="px-4 bg-black text-white rounded">Send</button>
      </div>
    </div>
  );
}
