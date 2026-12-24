import React from 'react';
import { GraduationCap, BookOpen, ShieldCheck, Sparkles, Cpu, Search, Database, Layers } from 'lucide-react';

export const CampusIllustration: React.FC = () => {
  return (
    <div className="relative w-full max-w-xl mx-auto h-52 md:h-64 flex items-center justify-center my-4 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 p-6 shadow-2xl shadow-indigo-950/50">
      {/* Background Animated Ambient Lights */}
      <div className="absolute -top-12 -left-12 w-40 h-40 bg-indigo-600/30 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-purple-600/30 rounded-full blur-3xl animate-pulse-glow" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:2rem_2rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40" />

      {/* Center 3D AI Campus Vault Concept Illustration */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-3">
        {/* Floating Orb Graphic */}
        <div className="relative flex items-center justify-center">
          {/* Rotating Orbit Rings */}
          <div className="absolute w-28 h-28 border border-indigo-500/40 rounded-full animate-spin-slow" />
          <div className="absolute w-36 h-36 border border-dashed border-purple-500/30 rounded-full animate-spin-slow [animation-direction:reverse]" />

          {/* Central Glow Core */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/50 animate-float">
            <GraduationCap className="w-9 h-9" />
          </div>

          {/* Satellite AI Floating Badges */}
          <div className="absolute -top-4 -right-8 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-indigo-500/50 text-[10px] font-bold text-indigo-300 flex items-center space-x-1 shadow-lg animate-bounce-subtle">
            <Cpu className="w-3 h-3 text-indigo-400" />
            <span>Gemini AI Core</span>
          </div>

          <div className="absolute -bottom-3 -left-8 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-emerald-500/50 text-[10px] font-bold text-emerald-300 flex items-center space-x-1 shadow-lg">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Verifiable Citations</span>
          </div>
        </div>

        {/* Status Line */}
        <div className="pt-2 flex items-center space-x-3 text-xs font-semibold text-slate-300 bg-slate-900/80 px-4 py-1.5 rounded-full border border-slate-800 backdrop-blur-md shadow-inner">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-emerald-400 font-mono">Knowledge Base Live</span>
          <span className="text-slate-600">•</span>
          <span className="text-indigo-300 font-mono">18 University Vaults Loaded</span>
        </div>
      </div>
    </div>
  );
};
