import React, { useState, useRef } from "react";
import { UploadCloud, FileText, Image, AlertCircle, X, HelpCircle, FileCheck2, ArrowUpRight } from "lucide-react";

interface UploadStageProps {
  onProcessFile: (fileData: string, mimeType: string, fileName: string, fileSize: string, customNotes: string) => void;
  isLoading: boolean;
}

export default function UploadStage({ onProcessFile, isLoading }: UploadStageProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [customNotes, setCustomNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (file: File) => {
    setErrorMsg("");
    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMsg("Invalid file type. Please upload a PDF or an Image (PNG, JPG, WEBP).");
      return;
    }

    // Checking max size of 15MB to prevent payload issues
    const maxSize = 15 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorMsg("File is too large. Live sandbox max limit is 15MB.");
      return;
    }

    setSelectedFile(file);

    // If image, generate local preview URL
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null); // It's a PDF
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setErrorMsg("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setErrorMsg("Please select a prescription or lab report first.");
      return;
    }

    try {
      // Read file content as base64
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onload = () => {
        const resultStr = reader.result as string;
        const base64Data = resultStr.split(",")[1];
        onProcessFile(
          base64Data,
          selectedFile.type,
          selectedFile.name,
          formatSize(selectedFile.size),
          customNotes
        );
      };
      reader.onerror = () => {
        setErrorMsg("Failed to read file contents.");
      };
    } catch (err: any) {
      setErrorMsg("Error parsing report: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xs relative">
        <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-2">
          New Diagnosis & Report Analysis
        </h3>
        <p className="text-xs text-slate-500 mb-6">
          Upload any medical image, receipt, doctor's prescription, or lab result PDF. Our compassionate AI Translator analyzes it into plain language.
        </p>

        {errorMsg && (
          <div className="mb-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-700 font-medium">{errorMsg}</div>
          </div>
        )}

        {/* Drag and Drop Area */}
        {!selectedFile ? (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 relative bg-gradient-to-b from-blue-50/20 to-transparent ${
              dragActive
                ? "border-blue-500 bg-blue-50/40 shadow-inner"
                : "border-slate-200 hover:border-blue-500 hover:bg-slate-50/50"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
            />
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-4 group-hover:bg-blue-100 transition-all">
                <UploadCloud className="w-7 h-7 text-blue-600" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                Drag &amp; drop file here, or <span className="text-blue-700 hover:underline">browse</span>
              </p>
              <p className="text-xxs text-slate-400 mt-2 leading-relaxed">
                Supports PDF or Images (PNG, JPG, WEBP) • Up to 15MB size limit
              </p>
            </div>
          </div>
        ) : (
          /* File Selected Workspace */
          <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl">
            <div className="flex items-center gap-4">
              {previewUrl ? (
                <div className="w-14 h-14 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs relative shrink-0">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-14 h-14 bg-white border border-slate-250 rounded-xl flex items-center justify-center text-slate-550 shrink-0">
                  <FileText className="w-7 h-7 text-blue-500 stroke-[1.5]" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {selectedFile.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xxs font-medium text-slate-400 uppercase tracking-wide">
                    {selectedFile.type.split("/")[1]}
                  </span>
                  <span className="text-slate-300 select-none">•</span>
                  <span className="text-xxs text-slate-500 font-medium">
                    {formatSize(selectedFile.size)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleRemoveFile}
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Custom Notes Section */}
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-widest">
              Additional Concerns / Patient Symptoms
            </label>
            <span className="text-[10px] text-slate-400 font-medium">(Optional)</span>
          </div>
          <textarea
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            placeholder="e.g. 'I was prescribed this because of mild anemia, but I keep feeling tired blockages.' or 'Doctor says blood pressure is slightly high, is that HbA1c normal?'"
            className="w-full h-24 p-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white resize-none transition-all"
          />
        </div>

        {/* Action Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={!selectedFile || isLoading}
            className={`px-6 py-3.5 rounded-2xl font-semibold text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer select-none ${
              !selectedFile || isLoading
                ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-slate-100"
                : "bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white shadow-md shadow-blue-200"
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Generate Layman Translation</span>
          </button>
        </div>
      </div>

      {/* Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl">
          <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded-lg flex items-center justify-center mb-3">
            <span className="text-xs font-bold font-mono">01</span>
          </div>
          <h4 className="text-sm font-semibold text-slate-800 mb-1">Upload Document</h4>
          <p className="text-xxs text-slate-400 leading-normal">
            Take a sharp photo of blood work or upload a diagnostic PDF report from your computer or portal.
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl">
          <div className="w-8 h-8 bg-slate-50 text-slate-700 rounded-lg flex items-center justify-center mb-3">
            <span className="text-xs font-bold font-mono">02</span>
          </div>
          <h4 className="text-sm font-semibold text-slate-800 mb-1">AI Agent Translates</h4>
          <p className="text-xxs text-slate-400 leading-normal">
            We isolate complicated medical jargon, translate tests into layman metrics, and verify standard instructions.
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl">
          <div className="w-8 h-8 bg-blue-50 text-blue-800 rounded-lg flex items-center justify-center mb-3">
            <span className="text-xs font-bold font-mono">03</span>
          </div>
          <h4 className="text-sm font-semibold text-slate-800 mb-1">Save &amp; Discuss</h4>
          <p className="text-xxs text-slate-400 leading-normal">
            Keep reports summarized in your cabinet, read explanations, and consult our follow-up chat to prep for your GP.
          </p>
        </div>
      </div>
    </div>
  );
}
