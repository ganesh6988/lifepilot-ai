"use client";

import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";

import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { Home } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data.user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      setUser(profile);
    };

    loadUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="flex min-h-screen bg-black text-white">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">

        {/* 🔥 TOP BAR */}
        <div className="flex justify-end items-center px-10 py-4 border-b border-white/10 relative">

          <div className="flex items-center gap-4">

            {/* HOME */}
            <Link
              href="/"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition"
            >
              <Home size={20} />
            </Link>

            {/* PROFILE DROPDOWN */}
            <div className="relative">

              <div
                onClick={() => setOpen(!open)}
                className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-semibold cursor-pointer"
              >
                {user?.username?.charAt(0).toUpperCase() || "U"}
              </div>

              {open && (
                <div className="absolute right-0 mt-2 w-40 bg-black border border-white/10 rounded-xl shadow-xl overflow-hidden">

                  <Link
                    href="/profile"
                    className="block px-4 py-3 hover:bg-white/10 transition"
                  >
                    👤 Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 hover:bg-white/10 transition text-red-400"
                  >
                    🚪 Logout
                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

        {/* PAGE */}
        <main className="flex-1 p-10 overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
}