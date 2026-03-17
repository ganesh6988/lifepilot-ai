"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data.user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      setUser(profile);
    };

    getUser();
  }, []);

  return (
    <nav className="w-full flex justify-between items-center px-10 py-4 bg-black text-white border-b border-gray-800">

      <Link href="/" className="text-xl font-bold text-blue-500">
        LifePilot AI
      </Link>

      <div className="flex items-center gap-6 text-gray-300">

        <Link href="/" className="hover:text-white">Home</Link>

        <Link href="/dashboard" className="hover:text-white">Dashboard</Link>

        <Link href="/goal" className="hover:text-white">Start Learning</Link>

        {!user ? (
          <Link href="/login" className="hover:text-white">
            Login
          </Link>
        ) : (
          <Link
            href="/profile"
            className="flex items-center gap-3 bg-white/5 px-3 py-2 rounded-lg border border-white/10 hover:bg-white/10 transition"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-semibold">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm">{user.username}</span>
          </Link>
        )}

      </div>
    </nav>
  );
}