import React, { useState } from "react";
import { Shield, Sparkles, User, Mail, Lock, Heart, ArrowRight } from "lucide-react";
import { AppUser } from "../types";

interface LoginScreenProps {
  onLoginSuccess: (user: AppUser) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password || (isRegister && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const storedUsers = localStorage.getItem("ai_medireport_users");
      const users = storedUsers ? JSON.parse(storedUsers) : [];

      if (isRegister) {
        // Register flow
        const exists = users.some((u: any) => u.email === email);
        if (exists) {
          setError("This email is already registered.");
          return;
        }

        const newUser = { name, email, password };
        users.push(newUser);
        localStorage.setItem("ai_medireport_users", JSON.stringify(users));
        
        onLoginSuccess({ name, email, isGuest: false });
      } else {
        // Login flow
        const user = users.find((u: any) => u.email === email && u.password === password);
        if (!user) {
          setError("Invalid email or password.");
          return;
        }
        onLoginSuccess({ name: user.name, email: user.email, isGuest: false });
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected storage error occurred.");
    }
  };

  const handleGuestLogin = () => {
    onLoginSuccess({
      name: "Guest Explorer",
      email: "guest@medireport.ai",
      isGuest: true,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-blue-100 selection:text-blue-900">
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl shadow-xl shadow-slate-100/40 p-8 md:p-10 relative overflow-hidden">
        {/* Subtle decorative colors */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-slate-100 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none" />

        {/* Logo and Greeting */}
        <div className="text-center relative z-10 mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-50 rounded-2xl text-blue-600 mb-4 ring-4 ring-blue-50/50">
            <Heart className="w-8 h-8 fill-blue-500/10 stroke-blue-600 stroke-[1.8]" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">
            AI MediReport
          </h2>
          <p className="mt-2 text-sm text-slate-500 max-w-xs mx-auto">
            Demystifying medical language and complex lab terminology into reassuring, friendly English.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 flex items-start gap-2">
            <span className="font-semibold select-none">!</span>
            <span>{error}</span>
          </div>
        )}

        {/* Dynamic Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-250"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-250"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all duration-250"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-medium text-sm rounded-xl shadow-lg shadow-blue-600/15 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
          >
            <span>{isRegister ? "Join AI MediReport" : "Sign In"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Change Mode Toggle */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="text-xs text-blue-750 font-medium hover:underline focus:outline-none cursor-pointer"
          >
            {isRegister
              ? "Already have an account? Sign In"
              : "New to MediReport? Create an account"}
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-6 text-center select-none">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <span className="relative z-10 px-3 bg-white text-xxs tracking-wider uppercase text-slate-400 font-semibold">
            Or Skip Setup
          </span>
        </div>

        {/* Sandbox Guest Token Entrance */}
        <button
          onClick={handleGuestLogin}
          type="button"
          className="w-full py-3 bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-700 font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer border border-slate-200/50"
        >
          <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/10" />
          <span>Launch Sandbox (Instant Guest Tour)</span>
        </button>

        {/* Medical disclaimer note */}
        <div className="mt-8 flex items-start gap-2 p-3 bg-slate-50/50 border border-slate-100 rounded-xl">
          <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-400 leading-normal">
            <strong>Patient Privacy Notice:</strong> Local account details are stored locally on your device. Never upload highly sensitive files on general, non-secure public servers. Always seek a board-certified physician for diagnosis.
          </p>
        </div>
      </div>
    </div>
  );
}
