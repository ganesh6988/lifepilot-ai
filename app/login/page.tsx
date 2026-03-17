"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";

export default function LoginPage() {

  const router = useRouter();

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [mode,setMode] = useState<"login" | "signup" | "reset">("login");
  const [loading,setLoading] = useState(false);

  /* ---------------------------------- */
  /* CHECK IF USER ALREADY LOGGED IN   */
  /* ---------------------------------- */

  useEffect(()=>{

    const checkUser = async () => {

      const { data } = await supabase.auth.getUser();

      if(data.user){

        // ✅ ensure profile exists
        const { data: existing } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .single();

        if (!existing) {
          await supabase.from("profiles").insert({
            id: data.user.id,
            email: data.user.email,
            username: data.user.email?.split("@")[0],
            avatar_url: ""
          });
        }

        router.push("/dashboard");
      }

    };

    checkUser();

  },[]);

  /* ---------------------------------- */
  /* EMAIL LOGIN                        */
  /* ---------------------------------- */

  const handleLogin = async () => {

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setLoading(false);

    if(error){
      alert(error.message);
      return;
    }

    // ✅ AFTER LOGIN → create profile
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (user) {
      const { data: existing } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!existing) {
        await supabase.from("profiles").insert({
          id: user.id,
          email: user.email,
          username: user.email?.split("@")[0],
          avatar_url: ""
        });
      }
    }

    router.push("/dashboard");

  };

  /* ---------------------------------- */
  /* SIGNUP                             */
  /* ---------------------------------- */

  const handleSignup = async () => {

    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if(error){
      alert(error.message);
      return;
    }

    const user = data.user;

    if(user){

      await supabase.from("profiles").insert({
        id: user.id,
        email: user.email,
        username: user.email?.split("@")[0],
        avatar_url: ""
      });

    }

    alert("Account created! Please check your email.");
  };

  /* ---------------------------------- */
  /* GOOGLE LOGIN                       */
  /* ---------------------------------- */

  const handleGoogle = async () => {

    await supabase.auth.signInWithOAuth({
      provider:"google",
      options:{
        redirectTo:"http://localhost:3000/dashboard"
      }
    });

  };

  /* ---------------------------------- */
  /* PASSWORD RESET                     */
  /* ---------------------------------- */

  const handleReset = async () => {

    if(!email){
      alert("Enter your email first.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email,{
      redirectTo:"http://localhost:3000/reset-password"
    });

    if(error){
      alert(error.message);
      return;
    }

    alert("Password reset link sent to your email.");

    setMode("login");

  };

  return (

    <main className="min-h-screen flex items-center justify-center bg-black text-white">

      <div className="w-full max-w-md p-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl">

        {/* TITLE */}

        <h1 className="text-3xl font-semibold text-center mb-2">
          LifePilot
        </h1>

        <p className="text-gray-400 text-center mb-8">
          AI Learning Platform
        </p>

        {/* GOOGLE LOGIN */}

        <button
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 py-3 border border-white/10 rounded-lg hover:bg-white/10 transition mb-6"
        >

          <FcGoogle size={22}/>
          Continue with Google

        </button>

        {/* DIVIDER */}

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-[1px] bg-white/10"/>
          <span className="text-sm text-gray-400">or</span>
          <div className="flex-1 h-[1px] bg-white/10"/>
        </div>

        {/* EMAIL INPUT */}

        <input
          className="w-full p-3 mb-4 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />

        {/* PASSWORD INPUT */}

        {mode !== "reset" && (
          <input
            type="password"
            className="w-full p-3 mb-6 bg-black/40 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="Password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />
        )}

        {/* LOGIN BUTTON */}

        {mode === "login" && (
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        )}

        {/* SIGNUP BUTTON */}

        {mode === "signup" && (
          <button
            onClick={handleSignup}
            disabled={loading}
            className="w-full py-3 bg-green-600 rounded-lg hover:bg-green-700 transition"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        )}

        {/* RESET BUTTON */}

        {mode === "reset" && (
          <button
            onClick={handleReset}
            className="w-full py-3 bg-yellow-600 rounded-lg hover:bg-yellow-700 transition"
          >
            Send Reset Link
          </button>
        )}

        {/* SWITCH MODES */}

        <div className="mt-6 text-center text-sm text-gray-400 space-y-2">

          {mode === "login" && (
            <p>
              Don't have an account?{" "}
              <span
                className="text-blue-400 cursor-pointer hover:underline"
                onClick={()=>setMode("signup")}
              >
                Create Account
              </span>
            </p>
          )}

          {mode === "signup" && (
            <p>
              Already have an account?{" "}
              <span
                className="text-blue-400 cursor-pointer hover:underline"
                onClick={()=>setMode("login")}
              >
                Login
              </span>
            </p>
          )}

          <p
            className="cursor-pointer hover:text-white"
            onClick={()=>setMode("reset")}
          >
            Forgot Password?
          </p>

        </div>

      </div>

    </main>
  );
}