"use client";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function Login() {
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const r = useRouter();

  async function submit(e: any) {
    e.preventDefault();
    const { data } = await axios.post("http://localhost:4000/auth/login", {
      emailOrUsername: id, password: pw
    });
    localStorage.setItem("access", data.accessToken);
    r.push("/feed");
  }
  return (
    <div className="min-h-screen grid place-items-center">
      <form onSubmit={submit} className="w-80 space-y-3">
        <input className="border w-full p-2" placeholder="email or username" value={id} onChange={e=>setId(e.target.value)} />
        <input className="border w-full p-2" type="password" placeholder="password" value={pw} onChange={e=>setPw(e.target.value)} />
        <button className="w-full p-2 bg-black text-white">Log in</button>
      </form>
    </div>
  );
}
