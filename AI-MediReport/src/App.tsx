import React, { useState, useEffect } from "react";
import {
  Heart,
  Archive,
  LogOut,
  User,
  Sparkles,
  RefreshCw,
  FolderHeart,
  ChevronRight,
  Printer,
  Undo2,
  Trash2,
  BookmarkPlus,
  Shield,
  Clock,
  HelpCircle,
  FileCheck2,
  BadgeAlert,
  ArrowRight
} from "lucide-react";

import { AppUser, SavedReport, TranslationResult } from "./types";
import LoginScreen from "./components/LoginScreen";
import UploadStage from "./components/UploadStage";
import DictionaryTab from "./components/DictionaryTab";
import LabTrackerTab from "./components/LabTrackerTab";
import PrescriptionTab from "./components/PrescriptionTab";
import DoctorChat from "./components/DoctorChat";

export default function App() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [history, setHistory] = useState<SavedReport[]>([]);
  const [activeReport, setActiveReport] = useState<SavedReport | null>(null);
  
  // Loading and progressive steps state
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Tabs state
  const [activeTab, setActiveTab] = useState<"narrative" | "lab" | "jargon" | "prescription" | "steps">("narrative");

  const progressiveSteps = [
    { title: "Uploading Clinical Data", detail: "Securifying stream & converting file structure to processable vector arrays..." },
    { title: "Optical Jargon Isolation", detail: "Scanning doctor notation layouts, Latin terms, and pathological phrases..." },
    { title: "Biomarker Reference Check", detail: "Comparing laboratory numeric indicators with general physiological baselines..." },
    { title: "Layman Synthesis", detail: "Structuring reassuring definitions, medication checklists, and consultation prep reports..." }
  ];

  // Auth checking on mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("ai_medireport_current_user");
      if (savedUser) {
        const u = JSON.parse(savedUser);
        setCurrentUser(u);
        loadHistory(u.email);
      }
    } catch (e) {
      console.error("Failed to restore session", e);
    }
  }, []);

  // Set progressive loading messages
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStep(0);
      setLoadingMessage(progressiveSteps[0].detail);
      
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          const next = prev + 1;
          if (next < progressiveSteps.length) {
            setLoadingMessage(progressiveSteps[next].detail);
            return next;
          } else {
            // Just repeat last message structure
            setLoadingMessage("Finalizing plain-language summary blocks...");
            return prev;
          }
        });
      }, 3500);
    } else {
      setLoadingStep(0);
      setLoadingMessage("");
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  const loadHistory = (email: string) => {
    try {
      const savedHistory = localStorage.getItem(`ai_medireport_history_${email}`);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      } else {
        setHistory([]);
      }
    } catch (e) {
      console.error("Failed to load user history", e);
    }
  };

  const handleLoginSuccess = (user: AppUser) => {
    setCurrentUser(user);
    localStorage.setItem("ai_medireport_current_user", JSON.stringify(user));
    loadHistory(user.email);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setHistory([]);
    setActiveReport(null);
    localStorage.removeItem("ai_medireport_current_user");
  };

  const handleProcessFile = async (
    fileData: string,
    mimeType: string,
    fileName: string,
    fileSize: string,
    customNotes: string
  ) => {
    if (!currentUser) return;
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileData,
          mimeType,
          customNotes,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to parse document. Please check the network context.");
      }

      const result: TranslationResult = await res.json();

      const newReport: SavedReport = {
        id: "rep-" + Date.now(),
        fileName,
        fileSize,
        fileType: mimeType.includes("pdf") ? "PDF" : "Image",
        uploadedAt: new Date().toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        customNotes,
        result,
      };

      // Save to local state and storage
      const updatedHistory = [newReport, ...history];
      setHistory(updatedHistory);
      localStorage.setItem(`ai_medireport_history_${currentUser.email}`, JSON.stringify(updatedHistory));
      
      setActiveReport(newReport);
      setActiveTab("narrative"); // Focus on narrative report translation tab
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred during medical report translation.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteReport = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    
    const confirmDelete = window.confirm("Are you sure you want to delete this report from your archive?");
    if (!confirmDelete) return;

    const updated = history.filter((r) => r.id !== id);
    setHistory(updated);
    localStorage.setItem(`ai_medireport_history_${currentUser.email}`, JSON.stringify(updated));

    if (activeReport?.id === id) {
      setActiveReport(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900 print:bg-white print:text-black">
      {/* Navigation Header bar */}
      <header className="bg-white border-b border-slate-150 py-4 px-6 md:px-12 flex items-center justify-between sticky top-0 z-40 shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
            <Heart className="w-6 h-6 fill-white/10 stroke-white" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-800">
              AI_MediReport
            </h1>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Layman Health Library</p>
          </div>
        </div>

        {/* User Badge Actions & Logouts */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2.5 p-1.5 pr-3.5 bg-slate-50 border border-slate-100 rounded-full">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold font-mono border border-white">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="text-left">
              <p className="text-xxs font-extrabold text-slate-700 truncate max-w-28 leading-none">
                {currentUser.name}
              </p>
              <span className="text-[9px] text-slate-400 font-medium">
                {currentUser.isGuest ? "Sandbox Guest" : "Private Patient"}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 hover:border-rose-100 transition-all cursor-pointer flex items-center gap-2"
            title="Sign out of Cabinet"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline text-xs font-semibold">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-8">
        
        {/* LEFT COMPONENT: Sidebar history & guidelines */}
        <aside className="w-full lg:w-80 shrink-0 space-y-6 print:hidden">
          {/* Cabinet past history list card */}
          <div className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
              <Archive className="w-5 h-5 text-blue-600" />
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                My MediCabinet Archive
              </h3>
              <span className="ml-auto bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold">
                {history.length}
              </span>
            </div>

            {history.length === 0 ? (
              <div className="py-10 text-center text-slate-400">
                <FolderHeart className="w-10 h-10 stroke-[1.2] text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-500">Your cabinet is empty</p>
                <p className="text-xxs max-w-44 mx-auto mt-1 leading-normal">Uploaded and translated reports accumulate here for easy reviews.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setActiveReport(item);
                      setActiveTab("narrative");
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden group ${
                      activeReport?.id === item.id
                        ? "bg-slate-800 text-white border-slate-800 shadow-md shadow-slate-900/10"
                        : "bg-slate-50 hover:bg-slate-100/70 border-slate-100 text-slate-800"
                    }`}
                  >
                    <div className="min-w-0 pr-6">
                      <p className="text-xs font-bold truncate tracking-normal">
                        {item.fileName}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[10px] font-semibold text-slate-400 group-hover:text-slate-500">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.uploadedAt.split(",")[0]}</span>
                        <span>•</span>
                        <span className="uppercase">{item.fileType}</span>
                      </div>
                    </div>

                    {/* Trash buttons */}
                    <button
                      onClick={(e) => handleDeleteReport(item.id, e)}
                      className={`absolute right-2 top-3 w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                        activeReport?.id === item.id
                          ? "text-slate-400 hover:text-rose-400 hover:bg-white/10"
                          : "text-slate-300 hover:text-rose-600 hover:bg-white"
                      }`}
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Practical Clinical Reminder Note */}
          <div className="bg-blue-50/20 border border-blue-100 p-5 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-100/10 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold text-xs uppercase tracking-wider">
              <Shield className="w-4 h-4" />
              <span>Translation Disclaimers</span>
            </div>
            <p className="text-[10px] text-blue-900/80 leading-normal mb-1">
              Our AI Translation system maps scientific lab jargon to layman vocabularies safely. It is built to organize findings and facilitate high-quality preparation before consults. <strong>Never</strong> self-administer medications or ignore physical discomfort based on AI reviews.
            </p>
          </div>
        </aside>

        {/* RIGHT COMPONENT: Action Panel & Translated Document View */}
        <main className="flex-1 min-w-0">
          
          {errorMsg && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3">
              <BadgeAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-rose-800">Interpretation Failure</p>
                <p className="text-xs text-rose-700 leading-normal mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* ACTIVE STATE 1: System processing translation (Progressive loader) */}
          {isLoading && (
            <div className="bg-white border border-slate-150 rounded-3xl p-10 md:p-14 text-center shadow-xs flex flex-col items-center justify-center min-h-[450px]">
              <div className="relative mb-6 flex items-center justify-center">
                {/* Dual rotating rings */}
                <div className="w-20 h-20 border-4 border-slate-100 rounded-full absolute" />
                <div className="w-20 h-20 border-4 border-t-blue-600 progress-spinner rounded-full animate-spin absolute" />
                <Heart className="w-8 h-8 text-blue-600 animate-pulse" />
              </div>

              <span className="text-xxs font-extrabold uppercase tracking-widest text-blue-700 bg-blue-50 px-3 py-1 rounded-full mb-3">
                Live AI Expert Agent
              </span>

              <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">
                {progressiveSteps[loadingStep]?.title || "Analyzing Document..."}
              </h3>
              
              <p className="text-[13px] text-slate-500 mt-2 max-w-sm leading-relaxed min-h-12">
                {loadingMessage}
              </p>

              {/* Step indicator pills */}
              <div className="mt-8 flex items-center gap-2">
                {progressiveSteps.map((step, index) => (
                  <div key={index} className="flex items-center">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        index === loadingStep
                          ? "w-8 bg-blue-600"
                          : index < loadingStep
                          ? "w-2.5 bg-blue-200"
                          : "w-2.5 bg-slate-100"
                      }`}
                    />
                    {index < progressiveSteps.length - 1 && <div className="w-1.5" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACTIVE STATE 2: Home Panel - No report loaded */}
          {!isLoading && !activeReport && (
            <UploadStage onProcessFile={handleProcessFile} isLoading={isLoading} />
          )}

          {/* ACTIVE STATE 3: Display Active Translated Report Result */}
          {!isLoading && activeReport && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Back controls row */}
              <div className="flex items-center justify-between gap-3 print:hidden">
                <button
                  onClick={() => setActiveReport(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Upload a New Report</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 active:scale-[0.98] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Translation Summary</span>
                </button>
              </div>

              {/* REPORT PAPER CONTAINER */}
              <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm relative overflow-hidden print:border-none print:shadow-none print:p-0">
                
                {/* Print layout header (visible ONLY during prints) */}
                <div className="hidden print:flex items-center justify-between border-b border-slate-200 pb-5 mb-6">
                  <div>
                    <h1 className="text-xl font-bold text-slate-800">AI MediReport Summary</h1>
                    <p className="text-xxs text-slate-400">Translated layman healthcare briefing</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold">User: {currentUser.name}</p>
                    <p className="text-xxs text-slate-400">Date: {activeReport.uploadedAt}</p>
                  </div>
                </div>

                {/* Patient Document Metadata block */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-150">
                  <div className="text-left w-full">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full select-none shrink-0 border border-blue-105">
                        Active Case
                      </span>
                      <span className="text-xxs text-slate-400 font-medium">ID: {activeReport.id}</span>
                    </div>

                    <h4 className="text-sm font-black text-slate-800 tracking-tight truncate mt-2">
                      {activeReport.fileName}
                    </h4>
                    
                    <p className="text-xxs text-slate-400 font-semibold uppercase mt-1">
                      Uploaded • {activeReport.uploadedAt} • {activeReport.fileType} Format ({activeReport.fileSize})
                    </p>
                  </div>

                  <div className="w-full md:w-auto shrink-0 flex flex-col text-left md:text-right gap-1 pt-3 md:pt-0 border-t border-slate-100 md:border-none">
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">Analysis Engine</span>
                    <span className="text-xs text-blue-700 font-bold flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-blue-500 fill-blue-500/10" />
                      Layman Translation Model
                    </span>
                  </div>
                </div>

                {/* Patient symptoms callout */}
                {activeReport.customNotes && (
                  <div className="mt-4 p-4 bg-blue-50/50 border border-blue-50/80 rounded-2xl text-left">
                    <p className="text-[10px] text-blue-700 font-bold uppercase tracking-widest mb-1">Symptoms / Notes Shared</p>
                    <p className="text-xs text-blue-900 leading-normal italic">
                      "{activeReport.customNotes}"
                    </p>
                  </div>
                )}

                {/* Tabs selection line (hidden in print) */}
                <div className="flex flex-wrap border-b border-slate-100 mt-6 gap-1 print:hidden select-none">
                  <button
                    onClick={() => setActiveTab("narrative")}
                    className={`px-4 py-2.5 text-xs font-bold leading-none border-b-2 transition-all cursor-pointer ${
                      activeTab === "narrative"
                        ? "border-blue-600 text-blue-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Narrative Translation
                  </button>
                  <button
                    onClick={() => setActiveTab("lab")}
                    className={`px-4 py-2.5 text-xs font-bold leading-none border-b-2 transition-all cursor-pointer ${
                      activeTab === "lab"
                        ? "border-blue-600 text-blue-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Lab Metrics ({activeReport.result.simplifiedValues.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("jargon")}
                    className={`px-4 py-2.5 text-xs font-bold leading-none border-b-2 transition-all cursor-pointer ${
                      activeTab === "jargon"
                        ? "border-blue-600 text-blue-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Jargon Glossary ({activeReport.result.keyFindings.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("prescription")}
                    className={`px-4 py-2.5 text-xs font-bold leading-none border-b-2 transition-all cursor-pointer ${
                      activeTab === "prescription"
                        ? "border-blue-600 text-blue-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Prescriptions ({activeReport.result.prescriptions.length})
                  </button>
                  <button
                    onClick={() => setActiveTab("steps")}
                    className={`px-4 py-2.5 text-xs font-bold leading-none border-b-2 transition-all cursor-pointer ${
                      activeTab === "steps"
                        ? "border-blue-600 text-blue-700 font-extrabold"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Consult Advice
                  </button>
                </div>

                {/* TAB WINDOW SPACE */}
                <div className="py-6 min-h-60 print:block">
                  
                  {/* TAB 1: Narrative summary translation markdown */}
                  {(activeTab === "narrative" || window.matchMedia("print").matches) && (
                    <div className="space-y-6 text-left print:block">
                      
                      {/* Summary callout bento box */}
                      <div className="p-5 bg-blue-50/30 border border-blue-100 rounded-2xl relative overflow-hidden">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-blue-800 mb-2">High-Level Executive Translation</h4>
                        <p className="text-xs sm:text-xs text-blue-900 leading-relaxed font-semibold">
                          {activeReport.result.summary}
                        </p>
                      </div>

                      {/* Complete narrative report text block */}
                      <div className="prose prose-slate prose-xs max-w-none text-slate-700 sm:leading-relaxed">
                        <h4 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-3 font-sans print:mt-8">
                          Laity Explanatory Clinical Record
                        </h4>
                        <div className="text-xs whitespace-pre-line leading-relaxed min-h-20 break-words font-sans text-slate-700 py-2">
                          {activeReport.result.laymanTranslation}
                        </div>
                      </div>

                      {/* Print-only lists display rendering */}
                      <div className="hidden print:block space-y-6 pt-10 border-t border-slate-100">
                        <h4 className="text-sm font-extrabold uppercase tracking-widest text-slate-900 border-b pb-2">Laboratory Values Tracker</h4>
                        <div className="space-y-2">
                          {activeReport.result.simplifiedValues.map((v, i) => (
                            <div key={i} className="flex justify-between border-b pb-1 text-xs">
                              <span><strong>{v.testName}</strong>: {v.interpretation}</span>
                              <span className="font-mono">{v.value} ({v.status})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: Laboratory Tracker */}
                  {activeTab === "lab" && (
                    <div className="animate-fade-in">
                      <LabTrackerTab values={activeReport.result.simplifiedValues} />
                    </div>
                  )}

                  {/* TAB 3: Pathological Jargon Glossary */}
                  {activeTab === "jargon" && (
                    <div className="animate-fade-in">
                      <DictionaryTab findings={activeReport.result.keyFindings} />
                    </div>
                  )}

                  {/* TAB 4: Prescriptions guide */}
                  {activeTab === "prescription" && (
                    <div className="animate-fade-in">
                      <PrescriptionTab prescriptions={activeReport.result.prescriptions} />
                    </div>
                  )}

                  {/* TAB 5: Actions steps & Doctor Consult questions */}
                  {activeTab === "steps" && (
                    <div className="space-y-6 text-left animate-fade-in">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-2 mb-1">
                          <FileCheck2 className="w-5 h-5 text-blue-600" />
                          Recommended Next Self-Care Actions
                        </h4>
                        <p className="text-xxs text-slate-400">Practical steps and standard lifestyle changes typically associated with these metrics.</p>
                      </div>

                      <div className="space-y-2.5">
                        {activeReport.result.actionableSteps.map((step, index) => (
                          <div key={index} className="flex items-start gap-3 p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                            <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-800 text-xs font-bold font-mono flex items-center justify-center shrink-0">
                              {index + 1}
                            </span>
                            <span className="text-xs text-slate-700 leading-normal">{step}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 border-t border-slate-100 pt-6">
                        <div className="flex items-center gap-2 mb-4">
                          <HelpCircle className="w-5 h-5 text-blue-600" />
                          <h4 className="text-sm font-bold text-slate-800 tracking-tight">
                            Smart Questions to Read your Doctor (GP)
                          </h4>
                        </div>

                        <div className="space-y-2">
                          {activeReport.result.suggestedQuestions.map((q, index) => (
                            <div key={index} className="flex items-start gap-2.5 p-3 bg-blue-50/20 border border-blue-50/40 rounded-xl">
                              <span className="text-blue-700 text-xs font-semibold select-none shrinking-0">Q:</span>
                              <span className="text-xs font-medium text-blue-950/90 leading-normal italic">
                                "{q}"
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Print Layout Footer */}
                <div className="hidden print:block border-t border-slate-200 pt-5 mt-10 text-center text-xxs text-slate-400 leading-normal">
                  <p>Translated by AI MediReport Patient Assistance Agent. This is an informational translation summary.</p>
                  <p>Ensure you verify all findings, therapeutic dosages, and prescriptions directly with your clinical provider.</p>
                </div>
              </div>

              {/* INTERACTIVE FOLLOW-UP CONSULTATION CHAT SECTION */}
              <div className="print:hidden">
                <DoctorChat reportContext={activeReport.result} />
              </div>

            </div>
          )}
        </main>
      </div>
    </div>
  );
}
