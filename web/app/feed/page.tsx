"use client";
import { useEffect, useState } from "react";
import axios from "axios";

type Post = { id:string; imageUrl:string; caption?:string; author:{username:string; avatarUrl?:string} }

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => {
    const token = localStorage.getItem("access");
    axios.get("http://localhost:4000/feed", { headers: { Authorization: `Bearer ${token}` }})
      .then(r => setPosts(r.data));
  }, []);
  return (
    <div className="max-w-lg mx-auto space-y-6 p-4">
      {posts.map(p => (
        <div key={p.id} className="border rounded-lg overflow-hidden bg-white">
          <div className="flex items-center gap-3 p-3">
            <div className="w-8 h-8 rounded-full bg-gray-200" />
            <span className="font-semibold">@{p.author.username}</span>
          </div>
          <img src={p.imageUrl} alt="" className="w-full" />
          {p.caption && <div className="p-3">{p.caption}</div>}
        </div>
      ))}
      {posts.length === 0 && <div className="text-center text-sm text-gray-500">No posts yet. Create via API.</div>}
    </div>
  );
}
