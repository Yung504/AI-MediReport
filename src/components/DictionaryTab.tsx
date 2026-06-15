import React, { useState } from "react";
import { Search, Info, HelpCircle, BookOpen } from "lucide-react";
import { KeyFinding } from "../types";

interface DictionaryTabProps {
  findings: KeyFinding[];
}

export default function DictionaryTab({ findings }: DictionaryTabProps) {
  const [search, setSearch] = useState("");

  const filtered = findings.filter(
    (item) =>
      item.term.toLowerCase().includes(search.toLowerCase()) ||
      item.explanation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Plain-English Jargon Dictionary
          </h4>
          <p className="text-xxs text-slate-400">
            Click or search terms to clarify high-complexity pathological vocabularies used in this report.
          </p>
        </div>

        {/* Dynamic Search Box */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search medical terms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white w-full md:w-60 transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl">
          <HelpCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-semibold">No medical terms matched "{search}"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item, index) => (
            <div
              key={index}
              className="p-4 bg-white border border-slate-100 hover:border-blue-200 rounded-2xl shadow-xs hover:shadow-md hover:shadow-slate-100/50 transition-all group"
            >
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-250">
                  <Info className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-800 tracking-wide uppercase group-hover:text-blue-700 transition-colors">
                    {item.term}
                  </h5>
                  <p className="text-xs text-slate-600 sm:leading-relaxed mt-1">
                    {item.explanation}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
