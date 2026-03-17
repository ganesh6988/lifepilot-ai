"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

import {
LayoutDashboard,
BookOpen,
Target,
Trophy,
Brain,
Flag,
PanelLeftClose,
PanelLeftOpen,
LogOut
} from "lucide-react";

export default function Sidebar() {

const pathname = usePathname();
const router = useRouter();

const [collapsed,setCollapsed] = useState(false);

/* ---------------- LOGOUT ---------------- */

const handleLogout = async () => {


await supabase.auth.signOut();

router.push("/login");


};

/* ---------------- NAV ITEM ---------------- */

const navItem = (href:string,icon:any,label:string) => {

const Icon = icon;

const active =
  pathname === href ||
  pathname.startsWith(href + "#");

return(

  <Link
    href={href}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
    ${
      active
      ? "bg-blue-600/20 text-blue-400"
      : "text-gray-400 hover:text-white hover:bg-white/10"
    }`}
  >

    <Icon size={18}/>

    {!collapsed && <span>{label}</span>}

  </Link>

);


};

return(


<aside
  className={`${
    collapsed ? "w-20" : "w-64"
  } transition-all duration-300
  min-h-screen
  bg-black
  border-r border-white/10
  flex flex-col
  p-5`}
>

  {/* TOP SECTION */}

  <div className="flex items-center justify-between mb-10">

    {!collapsed && (

      <div>

        <h1 className="text-xl font-bold text-blue-500">
          LifePilot
        </h1>

        <p className="text-xs text-gray-500">
          AI Learning Platform
        </p>

      </div>

    )}

    <button
      onClick={()=>setCollapsed(!collapsed)}
      className="text-gray-400 hover:text-white transition"
    >

      {collapsed
        ? <PanelLeftOpen size={20}/>
        : <PanelLeftClose size={20}/>
      }

    </button>

  </div>

  {/* MAIN NAVIGATION */}

  <nav className="flex flex-col gap-2 text-sm">

    {navItem("/dashboard",LayoutDashboard,"Dashboard")}

    {navItem("/study-plan",BookOpen,"Study Plan")}

    {navItem("/progress",Target,"Progress")}

    {navItem("/challenges",Trophy,"Challenges")}

    {navItem("/roadmap",Flag,"Roadmap")}

    {navItem("/mentor",Brain,"AI Mentor")}

  </nav>

  {/* DIVIDER */}

  {!collapsed && (
    <div className="border-t border-white/10 my-6"/>
  )}

  {/* SECONDARY NAV */}

  <nav className="flex flex-col gap-2 text-sm">

    {navItem("/goal",Target,"New Goal")}

  </nav>

  {/* LOGOUT BUTTON */}

  <div className="mt-auto">

    <button
      onClick={handleLogout}
      className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
    >

      <LogOut size={18}/>

      {!collapsed && <span>Logout</span>}

    </button>

  </div>

  {/* FOOTER */}

  {!collapsed && (

    <div className="text-xs text-gray-500 pt-6">

      <p>LifePilot AI</p>
      <p className="opacity-60">Build skills daily</p>

    </div>

  )}

</aside>

);

}
