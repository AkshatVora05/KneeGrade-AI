"use client";

import React from "react";
import { PredictionResponse } from "../lib/api";

interface ResultCardProps {
  result: PredictionResponse;
  originalFile: File | null;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, originalFile }) => {
  if (!result || !result.success) return null;

  // Set color styles depending on severity
  let severityColor = "bg-teal-500/10 text-teal-400 border-teal-500/30";
  let progressColor = "bg-teal-400";
  
  if (result.grade === "Grade 3") {
    severityColor = "bg-amber-500/10 text-amber-400 border-amber-500/30";
    progressColor = "bg-amber-400";
  } else if (result.grade === "Grade 4") {
    severityColor = "bg-rose-500/10 text-rose-400 border-rose-500/30";
    progressColor = "bg-rose-400";
  }

  const originalImageUrl = originalFile ? URL.createObjectURL(originalFile) : "";

  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* 1. Side-by-Side Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Original Radiograph */}
        <div className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60 p-3">
          <p className="text-xs font-semibold text-slate-400 mb-2 font-mono">Original Radiograph</p>
          <div className="aspect-square relative w-full rounded-lg overflow-hidden bg-black flex items-center justify-center">
            {originalImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={originalImageUrl}
                alt="Original Radiograph"
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs text-slate-600 font-mono">Original image missing</span>
            )}
          </div>
        </div>

        {/* Preprocessed Radiograph (CLAHE) */}
        <div className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60 p-3">
          <p className="text-xs font-semibold text-slate-400 mb-2 font-mono flex items-center justify-between">
            <span>Preprocessed Radiograph</span>
            <span className="text-[10px] bg-teal-500/10 text-teal-400 px-1.5 py-0.5 rounded font-bold">Auto-Processed</span>
          </p>
          <div className="aspect-square relative w-full rounded-lg overflow-hidden bg-black flex items-center justify-center">
            {result.preprocessed_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={result.preprocessed_image}
                alt="Preprocessed Radiograph"
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs text-slate-600 font-mono">Preprocessing failed</span>
            )}
            {/* Elegant laser scan line overlay */}
            <div className="absolute inset-x-0 h-0.5 bg-teal-400/60 shadow-[0_0_8px_#14b8a6] opacity-30 animate-laserSweep" />
          </div>
        </div>
      </div>

      {/* 2. Diagnosis and Class Probabilities */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main Verdict Card */}
        <div className="md:col-span-1 rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-mono">Model Assessment</span>
            <h3 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">{result.grade}</h3>
            <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full border mt-2 ${severityColor}`}>
              {result.severity} Severity
            </span>
          </div>

          <div className="mt-6 border-t border-slate-800/80 pt-4">
            <span className="text-xs font-medium text-slate-400 font-mono">Confidence Level</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-3xl font-black text-teal-400">{result.confidence}%</span>
            </div>
          </div>
        </div>

        {/* Probability Bars and Findings Card */}
        <div className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between space-y-4">
          {/* Clinical Findings Details */}
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-mono">Clinical Indication</span>
            <p className="text-xs text-slate-350 leading-relaxed mt-2.5">
              {result.description}
            </p>
          </div>

          {/* Probability Distribution bars */}
          <div className="space-y-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-mono">Class Probabilities</span>
            <div className="space-y-2 pt-1.5">
              {Object.entries(result.probabilities).map(([gradeName, probValue]) => {
                const isWinner = result.grade === gradeName;
                return (
                  <div key={gradeName} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className={isWinner ? "font-bold text-slate-200" : "text-slate-400"}>
                        {gradeName} {isWinner && "👈"}
                      </span>
                      <span className={isWinner ? "font-bold text-teal-400" : "text-slate-400"}>
                        {probValue.toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isWinner ? progressColor : "bg-slate-800"
                        }`}
                        style={{ width: `${probValue}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
