import React from "react";
import { Pill, ShieldAlert, HeartHandshake, Eye, AlertCircle } from "lucide-react";
import { PrescriptionItem } from "../types";

interface PrescriptionTabProps {
  prescriptions: PrescriptionItem[];
}

export default function PrescriptionTab({ prescriptions }: PrescriptionTabProps) {
  if (!prescriptions || prescriptions.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl">
        <Pill className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-semibold">No prescription medications or drug names found in this document.</p>
        <p className="text-xxs text-slate-400 mt-1 max-w-xs mx-auto">This report might be a general blood biomarker sheet, summary letter, or laboratory diagnostic report rather than a prescription.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xxs text-amber-800 leading-normal">
          <strong>Important Medication Notice:</strong> Dosages reflect the raw transcription of your doctor's note or receipt. Do NOT change your existing schedule, dose size, or frequency without obtaining explicit permission directly from your licensed physician.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {prescriptions.map((item, index) => (
          <div
            key={index}
            className="p-5 bg-white border border-slate-100 hover:border-blue-200 rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 flex items-start gap-4 relative overflow-hidden group"
          >
            {/* Soft decorative background dot */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/20 rounded-full blur-2xl pointer-events-none group-hover:scale-110 transition-transform" />

            <div className="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
              <Pill className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
            </div>

            <div className="space-y-2 min-w-0 flex-1">
              <div>
                <h5 className="text-sm font-bold text-slate-800 tracking-wide font-sans group-hover:text-blue-700 transition-colors">
                  {item.medicine}
                </h5>
                <p className="text-xxs font-semibold text-blue-600 uppercase tracking-widest mt-0.5">
                  Dose: {item.dosage || "Not explicitly specified"}
                </p>
              </div>

              <div className="border-t border-slate-100 my-1 pt-1.5" />

              <div>
                <div className="flex items-center gap-1.5 text-xxs font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-blue-600" />
                  <span>Purpose / What it's for</span>
                </div>
                <p className="text-xs text-slate-600 leading-normal">
                  {item.purpose}
                </p>
              </div>

              {item.instructions && (
                <div className="mt-2.5 p-2 bg-slate-50 border border-slate-100 rounded-lg">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase">
                    <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>Instructions Given</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {item.instructions}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
