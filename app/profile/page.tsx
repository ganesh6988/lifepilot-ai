"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {

  const [user, setUser] = useState<any>(null);
  const [xp, setXP] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);

  const [activity, setActivity] = useState<Record<string, number>>({});
  const [selectedDay, setSelectedDay] = useState<any>(null);

  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  /* ---------------- LOAD DATA ---------------- */

  useEffect(() => {
    const loadData = async () => {

      const { data } = await supabase.auth.getUser();
      const authUser = data.user;
      if (!authUser) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      setUser(profile);
      setNewName(profile?.username || "");

      const { data: stats } = await supabase
        .from("user_stats")
        .select("*")
        .eq("user_id", authUser.id)
        .single();

      if (stats) {
        setXP(stats.xp);
        setLevel(stats.level);
      }

      const { data: streakData } = await supabase
        .from("streaks")
        .select("*")
        .eq("user_id", authUser.id)
        .single();

      if (streakData) setStreak(streakData.streak_count);

      const { data: progress } = await supabase
        .from("progress")
        .select("created_at")
        .eq("user_id", authUser.id);

      const map: Record<string, number> = {};

      progress?.forEach((item:any) => {
        const date = new Date(item.created_at).toISOString().split("T")[0];
        map[date] = (map[date] || 0) + 1;
      });

      setActivity(map);
    };

    loadData();
  }, []);

  /* ---------------- SAVE PROFILE ---------------- */

  const saveProfile = async () => {
    setLoading(true);

    let avatar_url = user.avatar_url;

    if (avatarFile) {
      const filePath = `${user.id}/${Date.now()}`;

      const { error } = await supabase.storage
        .from("avatars")
        .upload(filePath, avatarFile, { upsert: true });

      if (!error) {
        const { data } = supabase.storage
          .from("avatars")
          .getPublicUrl(filePath);

        avatar_url = data.publicUrl;
      }
    }

    await supabase
      .from("profiles")
      .update({
        username: newName,
        avatar_url
      })
      .eq("id", user.id);

    setUser({ ...user, username: newName, avatar_url });
    setEditing(false);
    setLoading(false);
  };

  /* ---------------- HEATMAP ---------------- */

  const totalContributions = Object.values(activity).reduce(
    (a, b) => a + b,
    0
  );

  const days = 365;
  const today = new Date();

  const dates = [];

  for (let i = days; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);

    const key = d.toISOString().split("T")[0];
    const count = activity[key] || 0;

    dates.push({ date: key, count });
  }

  const weeks = [];
  for (let i = 0; i < dates.length; i += 7) {
    weeks.push(dates.slice(i, i + 7));
  }

  const getColor = (count: number) => {
    if (count === 0) return "bg-[#161b22]";
    if (count < 2) return "bg-[#0e4429]";
    if (count < 4) return "bg-[#006d32]";
    if (count < 6) return "bg-[#26a641]";
    return "bg-[#39d353]";
  };

  if (!user) return <div className="p-10 text-gray-400">Loading...</div>;

  return (
    <div className="min-h-screen bg-black text-white p-10">

      <div className="max-w-6xl mx-auto space-y-10">

        {/* 🔥 PROFILE HEADER */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 flex justify-between items-center shadow-xl">

          <div className="flex items-center gap-6">

            <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-800 border border-white/10">
              {user.avatar_url ? (
                <img src={user.avatar_url} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl font-bold">
                  {user.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div>
              {editing ? (
                <input
                  value={newName}
                  onChange={(e)=>setNewName(e.target.value)}
                  className="bg-black border border-white/20 px-3 py-1 rounded-lg"
                />
              ) : (
                <h1 className="text-2xl font-bold">{user.username}</h1>
              )}
              <p className="text-gray-400">{user.email}</p>

              {editing && (
                <input
                  type="file"
                  onChange={(e)=>setAvatarFile(e.target.files?.[0] || null)}
                  className="mt-2 text-sm"
                />
              )}
            </div>

          </div>

          <button
            onClick={() => editing ? saveProfile() : setEditing(true)}
            className="bg-blue-600 hover:bg-blue-500 px-5 py-2 rounded-xl transition"
          >
            {loading ? "Saving..." : editing ? "Save" : "Edit"}
          </button>

        </div>

        {/* 🔥 STATS */}
        <div className="grid grid-cols-3 gap-6">

          <div className="glass-card">
            <p className="text-2xl text-purple-400">{xp}</p>
            <p className="text-gray-400 text-sm">XP</p>
          </div>

          <div className="glass-card">
            <p className="text-2xl text-orange-400">🔥 {streak}</p>
            <p className="text-gray-400 text-sm">Streak</p>
          </div>

          <div className="glass-card">
            <p className="text-2xl text-blue-400">Level {level}</p>
            <p className="text-gray-400 text-sm">Level</p>
          </div>

        </div>

        {/* 🔥 HEATMAP */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">

          <h2 className="mb-4 text-sm text-gray-400">
            {totalContributions} contributions in the last year
          </h2>

          <div className="flex gap-[3px] overflow-x-auto">

            {weeks.map((week, i) => (
              <div key={i} className="flex flex-col gap-[3px]">

                {week.map((day:any, j:number) => (
                  <div
                    key={j}
                    onClick={() => setSelectedDay(day)}
                    title={`${day.date} • ${day.count} contributions`}
                    className={`w-3 h-3 rounded-sm cursor-pointer hover:scale-125 transition ${getColor(day.count)}`}
                  />
                ))}

              </div>
            ))}

          </div>

          {/* LEGEND */}
          <div className="flex justify-between mt-4 text-xs text-gray-400">
            <span>Less</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 bg-[#161b22]" />
              <div className="w-3 h-3 bg-[#0e4429]" />
              <div className="w-3 h-3 bg-[#006d32]" />
              <div className="w-3 h-3 bg-[#26a641]" />
              <div className="w-3 h-3 bg-[#39d353]" />
            </div>
            <span>More</span>
          </div>

        </div>

        {/* CLICKED DAY */}
        {selectedDay && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-xl">
            <h3 className="font-semibold">{selectedDay.date}</h3>
            <p className="text-gray-400 text-sm">
              {selectedDay.count} contributions
            </p>
          </div>
        )}

      </div>

    </div>
  );
}