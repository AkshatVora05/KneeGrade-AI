"use client";

import React, { useState, useEffect } from "react";
import { ImageUploader } from "../components/ImageUploader";
import { ResultCard } from "../components/ResultCard";
import { 
  checkBackendHealth, 
  predictKneeOsteoarthritis, 
  PredictionResponse 
} from "../lib/api";

export default function Home() {
  // 1. Reactive state variables
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Backend availability state
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "disconnected">("checking");
  const [backendError, setBackendError] = useState<string | null>(null);

  // 2. Query backend health status on mount
  useEffect(() => {
    const fetchHealth = async () => {
      try {
        setBackendStatus("checking");
        const health = await checkBackendHealth();
        if (health.model_status === "loaded") {
          setBackendStatus("connected");
          setBackendError(null);
        } else {
          setBackendStatus("disconnected");
          setBackendError("Model weights are not preloaded on Hugging Face Server.");
        }
      } catch (err) {
        setBackendStatus("disconnected");
        const msg = err instanceof Error ? err.message : "Cannot establish connection to server.";
        setBackendError(msg);
      }
    };

    fetchHealth();
  }, []);

  // 3. File upload and secure Axios prediction execution
  const handleAnalyze = async () => {
    if (!selectedFile) return;
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await predictKneeOsteoarthritis(selectedFile);
      setResult(response);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred during prediction.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 md:py-12 flex flex-col justify-start">
      {/* Header bar */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="/logo.png" 
              alt="KG AI Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-400">
              KneeGrade AI
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Knee Osteoarthritis Classification Portal (Grades 2-4)
            </p>
          </div>
        </div>

        {/* Server status badge */}
        <div className="flex items-center gap-2">
          {backendStatus === "checking" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-slate-650 animate-pulse" />
              Verifying Backend...
            </span>
          )}
          {backendStatus === "connected" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 border border-teal-500/30 text-teal-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping absolute" />
              <span className="w-2 h-2 rounded-full bg-teal-400 relative" />
              Server: Healthy
            </span>
          )}
          {backendStatus === "disconnected" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Server: Disconnected
            </span>
          )}
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="space-y-8 flex-1">
        {backendError && (
          <div className="rounded-xl bg-rose-950/20 border border-rose-500/30 p-4 text-xs font-mono text-rose-300 leading-relaxed">
            <span className="font-bold text-rose-400 uppercase mr-1">[Warning]:</span>
            {backendError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {/* Uploader Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-6">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-500/10 text-xs font-bold text-teal-400">
                ★
              </span>
              Radiograph Assessment
            </h2>

            <ImageUploader
              onFileSelected={setSelectedFile}
              selectedFile={selectedFile}
              onClear={handleClear}
              isLoading={isLoading}
            />

            {selectedFile && !result && !isLoading && (
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={backendStatus === "disconnected"}
                className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-teal-500 to-indigo-500 hover:from-teal-400 hover:to-indigo-400 text-slate-950 hover:shadow-[0_0_20px_rgba(20,184,166,0.15)] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition duration-150"
              >
                Analyze Radiograph
              </button>
            )}

            {isLoading && (
              <div className="w-full py-3 flex items-center justify-center gap-3 border border-teal-500/20 rounded-xl bg-teal-500/5 text-teal-400 text-sm font-semibold font-mono">
                <svg className="animate-spin h-5 w-5 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing & Evaluating...
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl bg-rose-950/30 border border-rose-500/30 p-4 text-sm text-rose-400 font-medium">
              {error}
            </div>
          )}

          {/* Results section */}
          {result && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-500/10 text-xs font-bold text-indigo-400">
                  ✓
                </span>
                Diagnostic Result
              </h2>
              <ResultCard result={result} originalFile={selectedFile} />
            </div>
          )}
        </div>
      </main>

      <footer className="mt-12 pt-6 border-t border-slate-900 text-center text-[10px] font-mono text-slate-650">
        KneeGrade AI • Automated Assessment System
      </footer>
    </div>
  );
}
