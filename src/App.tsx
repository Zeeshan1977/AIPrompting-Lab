/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, BookOpen, GraduationCap, CheckCircle, 
  Terminal, Landmark, AlertCircle, RefreshCw
} from "lucide-react";
import { INITIAL_CHECKLIST, INITIAL_REPORT_DRAFT } from "./data";
import { LabChecklistItem, PromptExperiment, ReportDraft } from "./types";
import ChecklistProgress from "./components/ChecklistProgress";
import Playground from "./components/Playground";
import ReportBuilder from "./components/ReportBuilder";

export default function App() {
  // Application Workspaces state
  const [checklist, setChecklist] = useState<LabChecklistItem[]>(INITIAL_CHECKLIST);
  const [experiments, setExperiments] = useState<PromptExperiment[]>([]);
  const [reportDraft, setReportDraft] = useState<ReportDraft>(INITIAL_REPORT_DRAFT);

  // Complete specific objective key helper
  const handleCompleteObjective = (id: string) => {
    setChecklist((prevList) =>
      prevList.map((item) =>
        item.id === id ? { ...item, completed: true } : item
      )
    );
  };

  // Record logs in active session memory
  const handleRecordExperiment = (newExp: PromptExperiment) => {
    setExperiments((prevExps) => [...prevExps, newExp]);

    // Check individual milestone completions based on the ran experiment details
    if (newExp.technique.includes("Zero-Shot") && newExp.promptType === "optimized") {
      handleCompleteObjective("chk_zero_shot");
    }
    if (newExp.technique.includes("Few-Shot") && newExp.promptType === "optimized") {
      handleCompleteObjective("chk_few_shot");
    }
    if (newExp.technique.includes("Chain-of-Thought") && newExp.promptType === "optimized") {
      handleCompleteObjective("chk_cot");
    }

    // Dynamic temperature analysis
    const allExperiments = [...experiments, newExp];
    const hasLowTemp = allExperiments.some((e) => e.temperature <= 0.2);
    const hasHighTemp = allExperiments.some((e) => e.temperature >= 0.8);
    if (hasLowTemp && hasHighTemp) {
      handleCompleteObjective("chk_parameters");
    }
  };

  // Set temperature complete directly
  const handleCheckTemperatureTuning = () => {
    const hasLowTemp = experiments.some((e) => e.temperature <= 0.2);
    const hasHighTemp = experiments.some((e) => e.temperature >= 0.8);
    if (hasLowTemp && hasHighTemp) {
      handleCompleteObjective("chk_parameters");
    }
  };

  const handleReportChange = (updatedReport: ReportDraft) => {
    setReportDraft(updatedReport);
    if (updatedReport.studentName.trim().length > 3) {
      handleCompleteObjective("chk_report_write");
    }
  };

  const handleResetSession = () => {
    setChecklist(INITIAL_CHECKLIST);
    setExperiments([]);
    setReportDraft(INITIAL_REPORT_DRAFT);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Upper Navigation Bar */}
      <header className="no-print bg-white border-b border-slate-250 px-6 py-4 sticky top-0 z-50 shadow-sm backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest mb-0.5">
                Panaversity AI-101 // Deliverable Companion
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                  AI Prompting Lab System <span className="text-slate-400 font-light underline decoration-indigo-200">2026 Edition</span>
                </h1>
                <span className="text-[9px] bg-slate-100 text-slate-600 font-mono font-bold px-2 py-0.5 rounded border border-slate-200">
                  v2.0.4 FINAL
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-[10px] font-mono text-slate-600 hidden md:flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Workspace Synced
            </div>
            
            <button
              onClick={handleResetSession}
              className="text-[10px] font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-3 h-3" /> Clear Session
            </button>
          </div>

        </div>
      </header>

      {/* Main Structural Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Lab Objectives, Playground Exercises & Terminal */}
        <section className="no-print lg:col-span-7 space-y-6">
          
          {/* Milestone checklist indicators */}
          <ChecklistProgress checklist={checklist} />

          {/* Prompting Laboratory zone */}
          <Playground 
            onRecordExperiment={handleRecordExperiment}
            onCompleteObjective={handleCompleteObjective}
            onCheckTemperatureTuning={handleCheckTemperatureTuning}
          />

        </section>

        {/* RIGHT COLUMN: Scholarly Academic Report Builder */}
        <section className="lg:col-span-5 h-full">
          <ReportBuilder 
            reportDraft={reportDraft}
            onChangeReport={handleReportChange}
            experiments={experiments}
            onCompleteChecklist={() => handleCompleteObjective("chk_report_write")}
          />
        </section>

      </main>

      {/* Bottom Legal Credit Disclaimer */}
      <footer className="no-print bg-slate-900 text-slate-400 py-4 px-8 text-[10px] flex flex-col sm:flex-row justify-between items-center border-t border-slate-800 gap-2 mt-12">
        <div className="flex items-center gap-4">
          <span>Panaversity Labs // Academic Requirement Unit</span>
          <span className="h-3 w-px bg-slate-700 hidden sm:inline"></span>
          <span className="hidden sm:inline">Experimenting with prompts and observing outcomes yields critical mastery.</span>
        </div>
        <div className="uppercase tracking-tighter font-bold text-slate-500">Panaversity AI-101 © 2026</div>
      </footer>

    </div>
  );
}
