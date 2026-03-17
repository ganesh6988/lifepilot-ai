"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function GoalPage() {

  const router = useRouter();

  const [goal, setGoal] = useState("");
  const [hours, setHours] = useState("");
  const [timeline, setTimeline] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {

    if(!goal || !hours || !timeline){
      alert("Please fill all fields");
      return;
    }

    setLoading(true);

    const { data:userData } = await supabase.auth.getUser();
    const user = userData.user;

    if(!user){
      alert("User not logged in");
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from("users")
      .insert([
        {
          user_id:user.id,
          goal:goal,
          daily_hours:Number(hours),
          timeline:Number(timeline)
        }
      ]);

    if(error){
      alert(error.message);
      setLoading(false);
      return;
    }

    const res = await fetch("/api/study-plan",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        goal:goal,
        timeline:Number(timeline),
        user_id:user.id
      })
    });

    const data = await res.json();

    if(!data.success){
      alert("Course generation failed");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  return (

    <main className="min-h-screen bg-[#020617] text-white flex flex-col items-center pt-20">

      <h1 className="text-4xl font-bold mb-10">
        Create Your Learning Goal
      </h1>

      <div className="space-y-6 w-full max-w-md">

        <input
          className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
          placeholder="Your Goal (Example: Python Developer)"
          value={goal}
          onChange={(e)=>setGoal(e.target.value)}
        />

        <input
          className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
          placeholder="Daily Study Hours"
          value={hours}
          onChange={(e)=>setHours(e.target.value)}
        />

        <input
          className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
          placeholder="Timeline in Months"
          value={timeline}
          onChange={(e)=>setTimeline(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 bg-blue-600 rounded-lg hover:bg-blue-500 transition"
        >
          {loading ? "Generating Course..." : "Generate Roadmap"}
        </button>

      </div>

    </main>
  );
}