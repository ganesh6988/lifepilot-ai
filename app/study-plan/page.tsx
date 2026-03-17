"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import { BookOpen, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";

export default function StudyPlan() {

  const [sessions,setSessions] = useState<any[]>([]);
  const [months,setMonths] = useState<number[]>([]);
  const [selectedMonth,setSelectedMonth] = useState<number>(1);
  const [selectedDay,setSelectedDay] = useState<any>(null);
  const [loading,setLoading] = useState(true);

  /* NEW STATES FOR COLLAPSE */
  const [collapseMonths,setCollapseMonths] = useState(false);
  const [collapseDays,setCollapseDays] = useState(false);

  /* ---------------- LOAD STUDY PLAN ---------------- */

  useEffect(()=>{

    const load = async()=>{

      try{

        const {data:userData} = await supabase.auth.getUser();
        const user = userData.user;

        if(!user){
          setLoading(false);
          return;
        }

        const {data,error} = await supabase
        .from("study_sessions")
        .select("*")
        .eq("user_id",user.id)
        .order("day",{ascending:true});

        if(error){
          console.log(error);
          setLoading(false);
          return;
        }

        if(data){

          setSessions(data);

          const monthCount = Math.ceil(data.length / 30);
          const monthArray:number[] = [];

          for(let i=1;i<=monthCount;i++){
            monthArray.push(i);
          }

          setMonths(monthArray);

          if(data.length>0){
            setSelectedDay(data[0]);
          }

        }

      }catch(err){
        console.log(err);
      }

      setLoading(false);

    }

    load();

  },[]);



  /* ---------------- LOAD AI LESSON ---------------- */

  const loadLesson = async(day:any)=>{

    setSelectedDay(day);

    if(day.explanation) return;

    try{

      const res = await fetch("/api/generate-lesson",{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          topic:day.topic
        })
      });

      const lesson = await res.json();

      const safeLesson = {
        concept:lesson?.concept || "",
        explanation:lesson?.explanation || "",
        example:lesson?.example || "",
        exercises:lesson?.practice || "",
        project:lesson?.project || "",
        resources:Array.isArray(lesson?.resources) ? lesson.resources : []
      };

      await supabase
      .from("study_sessions")
      .update({
        concept:safeLesson.concept,
        explanation:safeLesson.explanation,
        example:safeLesson.example,
        exercises:safeLesson.exercises,
        project:safeLesson.project,
        resources:safeLesson.resources
      })
      .eq("id",day.id);

      const updated = {
        ...day,
        ...safeLesson
      };

      setSelectedDay(updated);

      setSessions(prev =>
        prev.map(s =>
          s.id===day.id
          ? updated
          : s
        )
      );

    }catch(err){
      console.error("Lesson generation failed:",err);
    }

  };



  /* ---------------- COMPLETE DAY ---------------- */

  const completeDay = async(session:any)=>{

    try{

      const {data:userData} = await supabase.auth.getUser();
      const user = userData.user;

      if(!user) return;

      const newStatus = !session.completed;

      await supabase
      .from("study_sessions")
      .update({completed:newStatus})
      .eq("id",session.id);

      setSessions(prev =>
        prev.map(s =>
          s.id===session.id
            ? {...s,completed:newStatus}
            : s
        )
      );

      setSelectedDay({...session,completed:newStatus});

      await fetch("/api/xp",{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          user_id:user.id,
          xp:newStatus ? 20 : -20
        })
      });

      await fetch("/api/streak",{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          user_id:user.id
        })
      });

    }catch(err){
      console.log(err);
    }

  };



  /* ---------------- FILTER DAYS ---------------- */

  const startDay = (selectedMonth - 1) * 30 + 1;
  const endDay = selectedMonth * 30;

  const days = sessions.filter(
    s => s.day >= startDay && s.day <= endDay
  );



  /* ---------------- LOADING ---------------- */

  if(loading){
    return (
      <div className="flex min-h-screen">
        <Sidebar/>
        <div className="p-10 text-white">
          Loading study plan...
        </div>
      </div>
    );
  }



  return(

<div className="flex min-h-screen bg-black text-white">

<Sidebar/>

<main className="flex-1 flex">



{/* ---------------- MONTH COLUMN ---------------- */}

<div className={`${collapseMonths ? "w-16" : "w-64"} border-r border-white/10 p-4 transition-all duration-300 bg-black`}>
<div className="flex items-center justify-between mb-4">

{!collapseMonths && (
<h2 className="text-lg font-semibold">
Months
</h2>
)}

<button onClick={()=>setCollapseMonths(!collapseMonths)}>
{collapseMonths ? <ChevronRight size={18}/> : <ChevronLeft size={18}/>}
</button>

</div>

{!collapseMonths && months.map(m=>(

<div
key={m}
onClick={()=>setSelectedMonth(m)}
className={`p-3 rounded-lg cursor-pointer transition ${
selectedMonth===m
? "border border-blue-500 bg-blue-500/10"
: "hover:bg-white/10"
}`}
>

Month {m}

</div>

))}

</div>



{/* ---------------- DAYS COLUMN ---------------- */}

<div className={`${collapseDays ? "w-16" : "w-80"} border-r border-white/10 p-4 space-y-4 overflow-y-auto transition-all duration-300 bg-black`}>
<div className="flex items-center justify-between mb-4">

{!collapseDays && (
<h2 className="text-lg font-semibold">
Days
</h2>
)}

<button onClick={()=>setCollapseDays(!collapseDays)}>
{collapseDays ? <ChevronRight size={18}/> : <ChevronLeft size={18}/>}
</button>

</div>

{!collapseDays && days.map(day=>(

<div
key={day.id}
onClick={()=>loadLesson(day)}
className={`p-3 rounded-lg cursor-pointer transition ${
day.completed
? "bg-green-600/20 border border-green-500"
: selectedDay?.id === day.id
? "border border-blue-500 bg-blue-500/10"
: "hover:bg-white/10"
}`}
>

<p className="text-sm text-gray-400">
Day {day.day}
</p>

<p className="font-medium flex items-center gap-2">
<BookOpen size={16}/>
{day.topic}
</p>

</div>

))}

</div>



{/* ---------------- LESSON PANEL ---------------- */}

<div className="flex-1 bg-black border border-white/10 rounded-xl p-6 overflow-y-auto">

{!selectedDay && (
<p className="text-gray-400">
Select a day to view lesson
</p>
)}

{selectedDay && (

<div className="max-w-3xl space-y-8">

<h1 className="text-3xl font-semibold">
Day {selectedDay.day} — {selectedDay.topic}
</h1>



{/* Concept */}

{selectedDay.concept && (
<section>
<h3 className="font-semibold mb-2 text-blue-400">
Concept
</h3>

<p className="text-gray-300 whitespace-pre-line leading-relaxed">
{selectedDay.concept}
</p>
</section>
)}



{/* Explanation */}

<section>

<h3 className="font-semibold mb-3 text-blue-400 text-lg">
Explanation
</h3>

<div className="bg-white/5 border border-white/10 rounded-xl p-6 leading-relaxed space-y-4">

{selectedDay.explanation
? selectedDay.explanation.split("\n\n").map((line:string,i:number)=>(
<p key={i}>{line}</p>
))
: <p className="text-gray-400">Click the day to generate lesson.</p>
}

</div>

</section>



{/* Code Example */}

{selectedDay.example && (

<section>

<h3 className="font-semibold mb-3 text-blue-400 text-lg">
Code Example
</h3>

<pre className="bg-black/60 border border-white/10 p-5 rounded-xl text-sm font-mono overflow-x-auto">
{selectedDay.example}
</pre>

</section>

)}



{/* Practice */}

{selectedDay.exercises && (

<section>

<h3 className="font-semibold mb-3 text-blue-400 text-lg">
Practice Exercises
</h3>

<div className="space-y-3">

{selectedDay.exercises.split("\n").map((item:string,i:number)=>(

<div key={i} className="bg-black p-3 rounded-lg">
{item}
</div>

))}

</div>

</section>

)}



{/* Resources */}

{Array.isArray(selectedDay.resources) && selectedDay.resources.length>0 && (

<section>

<h3 className="font-semibold mb-3 text-blue-400 text-lg">
Learning Resources
</h3>

<div className="space-y-3">

{selectedDay.resources.map((r:any,i:number)=>(

<a
key={i}
href={r.link}
target="_blank"
className="block p-4 rounded-lg bg-black hover:bg-white/10 transition"
>

<p className="font-semibold">{r.title}</p>
<p className="text-sm text-gray-400">{r.platform}</p>

</a>

))}

</div>

</section>

)}



{/* Project */}

{selectedDay.project && (

<section>

<h3 className="font-semibold mb-2 text-blue-400">
Mini Project
</h3>

<p className="text-gray-300 whitespace-pre-line">
{selectedDay.project}
</p>

</section>

)}



<button
onClick={()=>completeDay(selectedDay)}
className={`px-6 py-2 rounded-lg flex items-center gap-2 transition ${
selectedDay.completed
? "bg-green-600 hover:bg-green-700"
: "bg-blue-600 hover:bg-blue-700"
}`}
>

{selectedDay.completed
? <>
<CheckCircle size={16}/>
Completed
</>
: "Complete Day"}

</button>

</div>

)}

</div>

</main>

</div>

)

}