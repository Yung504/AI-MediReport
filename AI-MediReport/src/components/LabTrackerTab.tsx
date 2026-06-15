import React from "react";
import { Activity, AlertTriangle, CheckCircle, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { SimplifiedValue } from "../types";

interface LabTrackerTabProps {
  values: SimplifiedValue[];
}

export default function LabTrackerTab({ values }: LabTrackerTabProps) {
  const getStatusConfig = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("high")) {
      return {
        bg: "bg-rose-50 border-rose-100",
        badge: "bg-rose-100 text-rose-700",
        textColor: "text-rose-700",
        icon: <TrendingUp className="w-4 h-4 text-rose-600" />,
        label: "High"
      };
    } else if (s.includes("low")) {
      return {
        bg: "bg-amber-50 border-amber-100",
        badge: "bg-amber-100 text-amber-700",
        textColor: "text-amber-700",
        icon: <TrendingDown className="w-4 h-4 text-amber-600" />,
        label: "Low"
      };
    } else if (s.includes("normal") || s.includes("optimal") || s.includes("regular")) {
      return {
        bg: "bg-blue-50/40 border-blue-100",
        badge: "bg-blue-100 text-blue-800",
        textColor: "text-blue-800",
        icon: <CheckCircle className="w-4 h-4 text-blue-600" />,
        label: "Within Range"
      };
    } else {
      return {
        bg: "bg-purple-50 border-purple-100",
        badge: "bg-purple-100 text-purple-700",
        textColor: "text-purple-700",
        icon: <AlertTriangle className="w-4 h-4 text-purple-600" />,
        label: "Attention"
      };
    }
  };

  if (!values || values.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl">
        <Activity className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-semibold">No structured lab biomarkers or scores found in this document.</p>
        <p className="text-xxs text-slate-400 mt-1 max-w-xs mx-auto">This might be a textual letter, summary note, or a prescription rather than a lab data sheet.</p>
      </div>
    );
  }

  // Count high, low, normal
  const counts = values.reduce(
    (acc, val) => {
      const s = val.status.toLowerCase();
      if (s.includes("high")) acc.high++;
      else if (s.includes("low")) acc.low++;
      else if (s.includes("normal") || s.includes("optimal") || s.includes("regular")) acc.normal++;
      else acc.other++;
      return acc;
    },
    { high: 0, low: 0, normal: 0, other: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Short dashboard count */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/55 border border-slate-100 p-4 rounded-2xl">
        <div className="p-3 bg-white border border-slate-100 rounded-xl text-center">
          <p className="text-xxs text-slate-400 font-semibold uppercase tracking-wider">Total Tests</p>
          <p className="text-lg font-bold text-slate-800 mt-0.5">{values.length}</p>
        </div>
        <div className="p-3 bg-white border border-slate-100 rounded-xl text-center">
          <p className="text-xxs text-blue-700 font-semibold uppercase tracking-wider">Within Range</p>
          <p className="text-lg font-bold text-blue-600 mt-0.5">{counts.normal}</p>
        </div>
        <div className="p-3 bg-white border border-slate-100 rounded-xl text-center">
          <p className="text-xxs text-rose-700 font-semibold uppercase tracking-wider">Above Range</p>
          <p className="text-lg font-bold text-rose-600 mt-0.5">{counts.high}</p>
        </div>
        <div className="p-3 bg-white border border-slate-100 rounded-xl text-center">
          <p className="text-xxs text-amber-700 font-semibold uppercase tracking-wider">Below Range</p>
          <p className="text-lg font-bold text-amber-600 mt-0.5">{counts.low}</p>
        </div>
      </div>

      <div className="space-y-4">
        {values.map((item, index) => {
          const cfg = getStatusConfig(item.status);
          return (
            <div
              key={index}
              className={`p-5 rounded-2xl border ${cfg.bg} flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:translate-x-0.5 duration-200`}
            >
              <div className="space-y-1 min-w-0 max-w-xl">
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${cfg.badge}`}>
                  {cfg.icon}
                  <span>{cfg.label}</span>
                </span>
                <h5 className="text-sm font-bold text-slate-800 tracking-wide mt-2">
                  {item.testName}
                </h5>
                <p className="text-xs text-slate-600 leading-normal">
                  {item.interpretation}
                </p>
              </div>

              {/* Lab Value Capsule right side */}
              <div className="bg-white border border-slate-200/50 rounded-2xl px-5 py-3 text-center shrink-0 min-w-32 shadow-xs">
                <p className="text-xxs text-slate-400 font-medium tracking-wider uppercase mb-0.5">Value Score</p>
                <p className={`text-sm font-black ${cfg.textColor} font-mono tracking-tight`}>
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
