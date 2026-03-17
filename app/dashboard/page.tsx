"use client";

import { generateRoadmap } from "@/lib/roadmap";
import { getDailyChallenge } from "@/lib/dailyChallenge";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TrendingUp, Flame, CheckCircle, Book } from "lucide-react";
import ProgressBar from "@/components/ui/ProgressBar";


export default function Dashboard() {

  const [goalData, setGoalData] = useState<any>(null);
  const [aiRoadmap, setAiRoadmap] = useState("");
  const [dailyPlan, setDailyPlan] = useState("");

  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [problemsSolved, setProblemsSolved] = useState(0);

  const [xp, setXP] = useState(0);
  const [level, setLevel] = useState(1);

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);

  const router = useRouter();

useEffect(() => {

  const checkUser = async () => {

    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      router.push("/login");
    }

  };

  checkUser();

}, []);

  

  /* ---------------- AI CHAT ---------------- */

  const sendMessage = async () => {

    if (!chatInput.trim()) return;

    const userMessage = { role: "user", content: chatInput };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput("");
    setLoadingChat(true);

    try {

      const res = await fetch("/api/ai-mentor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: chatInput,
          goal: goalData?.goal,
          topic: roadmap.find((t:any)=>!completedTopics.includes(t))
        })
      });

      const data = await res.json();

      const aiMessage = {
        role: "assistant",
        content: data.reply
      };

      setChatMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error(error);
    }

    setLoadingChat(false);
  };

  /* ---------------- ROADMAP PROGRESS ---------------- */

  const markComplete = async (topic: string) => {

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) return;

    const completed = completedTopics.includes(topic);

    if (completed) {

      await supabase
        .from("progress")
        .delete()
        .eq("user_id", user.id)
        .eq("topic", topic);

      setCompletedTopics(prev => prev.filter(t => t !== topic));

    } else {

      await supabase.from("progress").insert([
        {
          user_id: user.id,
          topic: topic,
          completed: true
        }
      ]);

      setCompletedTopics(prev => [...prev, topic]);

      /* update streak */

      const streakRes = await fetch("/api/streak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user.id
        })
      });

      const streakData = await streakRes.json();
      setStreak(streakData.streak);

      /* add XP */

      await fetch("/api/xp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user.id,
          xp: 20
        })
      });

      setXP(prev => prev + 20);
    }

  };

  /* ---------------- LOAD USER DATA ---------------- */

  useEffect(() => {

    const fetchData = async () => {

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;

      if (!user) return;

      /* progress */

      const { data: progress } = await supabase
        .from("progress")
        .select("*")
        .eq("user_id", user.id);

      if (progress) {

        setCompletedTopics(
          progress
            .filter((p:any)=>p.completed)
            .map((p:any)=>p.topic)
        );

        setProblemsSolved(
          progress.filter((p:any)=>p.completed).length
        );

      }

      /* user goal */

      const { data } = await supabase
        .from("users")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (data) setGoalData(data);

      /* user stats */

      const { data: stats } = await supabase
        .from("user_stats")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (stats) {
        setXP(stats.xp);
        setLevel(stats.level);
      }

      /* streak */

      const { data: streakData } = await supabase
        .from("streaks")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (streakData) setStreak(streakData.streak_count);

    };

    fetchData();

  }, []);

  /* ---------------- AI ROADMAP ---------------- */

  useEffect(() => {

    if (!goalData) return;

    fetch("/api/ai-roadmap", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        goal: goalData.goal,
        hours: goalData.daily_hours,
        timeline: goalData.timeline
      })
    })
      .then(res => res.json())
      .then(data => setAiRoadmap(data.roadmap));

  }, [goalData]);

  /* ---------------- AI DAILY PLAN ---------------- */

  useEffect(() => {

    if (!goalData) return;

    fetch("/api/ai-daily-plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        goal: goalData.goal,
        hours: goalData.daily_hours
      })
    })
      .then(res => res.json())
      .then(data => setDailyPlan(data.plan));

  }, [goalData]);

  if (!goalData) return <div className="p-10">Loading...</div>;

  const roadmap = generateRoadmap(goalData.goal || "");

  const progressPercent = Math.min(
    100,
    Math.round((completedTopics.length / roadmap.length) * 100)
  );

  const currentTopic =
  roadmap.find((t:any)=>!completedTopics.includes(t)) || "Completed";

const challenge = getDailyChallenge(currentTopic);

  return (

<div className="max-w-7xl mx-auto space-y-14">

{/* ---------------- OVERVIEW ---------------- */}

<section>

<h1 className="text-4xl font-semibold mb-6">
LifePilot Dashboard
</h1>

<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

{/* Progress */}

<div className="glass p-6 rounded-xl flex items-center justify-between">
<div>
<p className="text-gray-400">Progress</p>
<p className="text-3xl font-bold text-blue-400">
{progressPercent}%
</p>
<ProgressBar value={progressPercent}/>
</div>
<TrendingUp className="text-blue-400"/>
</div>

{/* Problems solved */}

<div className="glass p-6 rounded-xl flex items-center justify-between">
<div>
<p className="text-gray-400">Problems Solved</p>
<p className="text-3xl font-bold text-green-400">
{problemsSolved}
</p>
</div>
<CheckCircle className="text-green-400"/>
</div>

{/* Streak */}

<div className="glass p-6 rounded-xl flex items-center justify-between">
<div>
<p className="text-gray-400">Learning Streak</p>
<p className="text-3xl font-bold text-orange-400">
🔥 {streak}
</p>
</div>
<Flame className="text-orange-400"/>
</div>

{/* Current topic */}

<div className="glass p-6 rounded-xl flex items-center justify-between">
<div>
<p className="text-gray-400">Current Topic</p>
<p className="text-lg">{currentTopic}</p>
</div>
<Book className="text-blue-400"/>
</div>

{/* XP */}

<div className="glass p-6 rounded-xl">

<p className="text-gray-400">XP Points</p>

<p className="text-3xl font-bold text-purple-400">
{xp} XP
</p>

<p className="text-sm text-gray-400">
Level {level}
</p>

<div className="w-full bg-white/10 h-2 rounded-full mt-3">

<div
className="bg-purple-500 h-2 rounded-full"
style={{ width:`${xp%100}%` }}
/>

</div>

<p className="text-xs text-gray-500 mt-1">
{100-(xp%100)} XP to next level
</p>

</div>

</div>

</section>

{/* ---------------- CHALLENGE ---------------- */}

{challenge && (

<section className="glass p-6 rounded-xl">

<h2 className="text-xl font-semibold mb-4">
Daily Coding Challenge
</h2>

<p>Topic: {challenge.topic}</p>
<p>Difficulty: {challenge.difficulty}</p>
<p>Platform: {challenge.platform}</p>

<a
href={challenge.link}
target="_blank"
className="text-blue-400 block mt-2"
>
Solve Challenge →
</a>

</section>

)}

{/* ---------------- AI ROADMAP ---------------- */}

<section className="glass p-6 rounded-xl">

<h2 className="text-xl font-semibold mb-4">
AI Learning Roadmap
</h2>

<div className="whitespace-pre-wrap text-gray-300">
{aiRoadmap}
</div>

</section>

{/* ---------------- DAILY PLAN ---------------- */}

<section className="glass p-6 rounded-xl">

<h2 className="text-xl font-semibold mb-4">
Today's AI Study Plan
</h2>

<div className="whitespace-pre-wrap text-gray-300">
{dailyPlan}
</div>

</section>

{/* ---------------- PROGRESS ---------------- */}

<section className="glass p-6 rounded-xl">

<h2 className="text-xl font-semibold mb-4">
Learning Progress
</h2>

<div className="space-y-3">

{roadmap.map((item:any,index:number)=>{

const completed = completedTopics.includes(item);

return(

<div
key={index}
className="flex justify-between items-center bg-white/5 px-4 py-3 rounded-lg"
>

<span className="font-medium">
{item}
</span>

<button
onClick={()=>markComplete(item)}
className={`text-sm px-3 py-1 rounded ${
completed
? "bg-green-600"
: "bg-blue-600 hover:bg-blue-500"
}`}
>

{completed ? "Completed" : "Complete"}

</button>

</div>

)

})}

</div>

</section>

{/* ---------------- AI MENTOR ---------------- */}

<section className="glass p-6 rounded-xl">

<h2 className="text-xl font-semibold mb-4">
AI Mentor
</h2>

<div className="h-64 overflow-y-auto space-y-3 mb-4">

{chatMessages.map((msg,i)=>(

<div
key={i}
className={`p-3 rounded-xl max-w-[75%] ${
msg.role==="user"
? "bg-blue-600 ml-auto"
: "bg-white/10"
}`}
>
{msg.content}
</div>

))}

{loadingChat && (
<p className="text-gray-400">
AI thinking...
</p>
)}

</div>

<div className="flex gap-2">

<input
value={chatInput}
onChange={(e)=>setChatInput(e.target.value)}
onKeyDown={(e)=>e.key==="Enter" && sendMessage()}
placeholder="Ask your AI mentor..."
className="flex-1 bg-white/10 rounded-lg px-4 py-2"
/>

<button
onClick={sendMessage}
className="bg-blue-600 px-4 py-2 rounded-lg"
>
Send
</button>

</div>

</section>

</div>

  );
}