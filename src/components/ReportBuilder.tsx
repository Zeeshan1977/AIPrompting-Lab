/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  FileText, Download, CheckSquare, Square, Eye, Edit3, 
  Sparkles, GraduationCap, Calendar, User, Info, Check, Copy,
  Printer
} from "lucide-react";
import { ReportDraft, PromptExperiment } from "../types";

interface ReportBuilderProps {
  reportDraft: ReportDraft;
  onChangeReport: (updated: ReportDraft) => void;
  experiments: PromptExperiment[];
  onCompleteChecklist: () => void;
}

export default function ReportBuilder({ 
  reportDraft, 
  onChangeReport, 
  experiments,
  onCompleteChecklist
}: ReportBuilderProps) {
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("preview");
  const [copied, setCopied] = useState<boolean>(false);

  const handleTextChange = (field: keyof ReportDraft, value: any) => {
    onChangeReport({
      ...reportDraft,
      [field]: value,
    });
    onCompleteChecklist(); // Complete objective 5 if they edit/save report!
  };

  const handleTechniqueToggle = (techKey: keyof ReportDraft["effectiveTechniques"]) => {
    const nextTechs = {
      ...reportDraft.effectiveTechniques,
      [techKey]: !reportDraft.effectiveTechniques[techKey],
    };
    onChangeReport({
      ...reportDraft,
      effectiveTechniques: nextTechs,
    });
    onCompleteChecklist();
  };

  // Compile full Markdown presentation for the student report
  const compileMarkdownReport = (): string => {
    const selectedTechNames = Object.entries(reportDraft.effectiveTechniques)
      .filter(([_, enabled]) => enabled)
      .map(([key]) => {
        if (key === "zeroShot") return "- Zero-Shot Structure Extraction & Schemas";
        if (key === "fewShot") return "- Few-Shot Conversational Alignment Demonstration";
        if (key === "chainOfThought") return "- Chain-of-Thought (CoT) Logic Sequencing";
        if (key === "rolePlaying") return "- System Instructions Constraints & Personas";
        if (key === "selfCorrection") return "- Metacognitive Critiques & Multi-stage Correction Runs";
        if (key === "parameterTuning") return "- Parameter Customization (Varying Temperature Indicators)";
        return `- ${key}`;
      })
      .join("\n");

    let md = `# LAB REPORT: ${reportDraft.labTitle}
**Student Name:** ${reportDraft.studentName || "Z. Sean Abas"}
**Course Name:** ${reportDraft.courseName}
**Submission Date:** ${reportDraft.submissionDate}

---

## 1. What I Learned from the Lab Documentation
${reportDraft.learnedOverview}

## 2. How My Prompting Capabilities Advanced
${reportDraft.promptingImprovement}

## 3. Most Effective Prompting Techniques & Frameworks
Selected modern techniques that delivered the highest accuracy:
${selectedTechNames || "*No core techniques selected.*"}

### Analysis & Justification
${reportDraft.techniquesJustification}

## 4. Challenges Encountered & Systematic Solutions
### Identified Friction Points:
${reportDraft.challengesFaced}

### Resolved Approaches:
${reportDraft.solutionsApplied}

---

## APPENDIX: Live Experimental Lab Playground Log
Below are the actual live responses and comparisons generated during this laboratory:

`;

    if (experiments.length === 0) {
      md += "*No experiments logged in the active workspace memory yet. Use the Playground with different examples to populate this logs grid!*";
    } else {
      experiments.forEach((exp, i) => {
        md += `### Experiment Log #${i + 1}: ${exp.taskTitle}
- **Prompt Technique:** ${exp.technique}
- **Run Class:** ${exp.promptType.toUpperCase()}
- **Parameters:** Model: \`gemini-3.5-flash\` | Temp: \`${exp.temperature}\`
- **Output Response Snippet:** 
\`\`\`text
${exp.responseOutput || "Logged response placeholder"}
\`\`\`

`;
      });
    }

    return md;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(compileMarkdownReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadReportFile = () => {
    const mdContent = compileMarkdownReport();
    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `AI_Prompting_Lab_Report_${reportDraft.studentName.replace(/\s+/g, '_') || "Student"}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const compilePlaintextReport = (): string => {
    const selectedTechNames = Object.entries(reportDraft.effectiveTechniques)
      .filter(([_, enabled]) => enabled)
      .map(([key]) => {
        if (key === "zeroShot") return "  - Zero-Shot Structure Extraction & Schemas";
        if (key === "fewShot") return "  - Few-Shot Conversational Alignment Demonstration";
        if (key === "chainOfThought") return "  - Chain-of-Thought (CoT) Logic Sequencing";
        if (key === "rolePlaying") return "  - System Instructions Constraints & Personas";
        if (key === "selfCorrection") return "  - Metacognitive Critiques & Multi-stage Correction Runs";
        if (key === "parameterTuning") return "  - Parameter Customization (Varying Temperature Indicators)";
        return `  - ${key}`;
      })
      .join("\n");

    const border = "================================================================================";
    const separator = "--------------------------------------------------------------------------------";
    
    let txt = `${border}\n`;
    txt += `                    PANAIVERSITY LABS DELIVERABLE REPORT\n`;
    txt += `${border}\n\n`;
    txt += `LAB TITLE:       ${reportDraft.labTitle}\n`;
    txt += `STUDENT NAME:    ${reportDraft.studentName || "Z. Sean Abas"}\n`;
    txt += `COURSE NAME:     ${reportDraft.courseName}\n`;
    txt += `SUBMISSION DATE: ${reportDraft.submissionDate}\n\n`;
    txt += `${separator}\n\n`;
    
    txt += `1. WHAT I LEARNED FROM THE LAB DOCUMENTATION\n`;
    txt += `${separator}\n`;
    txt += `${reportDraft.learnedOverview}\n\n`;
    
    txt += `2. HOW MY PROMPTING CAPABILITIES ADVANCED\n`;
    txt += `${separator}\n`;
    txt += `${reportDraft.promptingImprovement}\n\n`;
    
    txt += `3. MOST EFFECTIVE PROMPTING TECHNIQUES & FRAMEWORKS\n`;
    txt += `${separator}\n`;
    txt += `Selected modern techniques:\n`;
    txt += `${selectedTechNames || "  *No core techniques selected.*"}\n\n`;
    txt += `Analysis & Justification:\n`;
    txt += `${reportDraft.techniquesJustification}\n\n`;
    
    txt += `4. CHALLENGES ENCOUNTERED & SYSTEMATIC SOLUTIONS\n`;
    txt += `${separator}\n`;
    txt += `Identified Friction Points:\n`;
    txt += `${reportDraft.challengesFaced}\n\n`;
    txt += `Resolved Approaches:\n`;
    txt += `${reportDraft.solutionsApplied}\n\n`;
    
    txt += `${border}\n`;
    txt += `           APPENDIX: LIVE EXPERIMENTAL LAB PLAYGROUND LOG\n`;
    txt += `${border}\n\n`;
    
    if (experiments.length === 0) {
      txt += "*No experiments logged in the active workspace memory yet.*\n";
    } else {
      experiments.forEach((exp, i) => {
        txt += `EXPERIMENT LOG #${i + 1}: ${exp.taskTitle}\n`;
        txt += `  - Technique:    ${exp.technique}\n`;
        txt += `  - Run Class:    ${exp.promptType.toUpperCase()}\n`;
        txt += `  - Parameters:   Model: gemini-3.5-flash | Temp: ${exp.temperature}\n`;
        txt += `  - Output Response:\n` + separator.substring(0, 40) + "\n";
        txt += `${exp.responseOutput || "Logged response placeholder"}\n`;
        txt += separator.substring(0, 40) + "\n\n";
      });
    }
    
    return txt;
  };

  const downloadTextReport = () => {
    const textContent = compilePlaintextReport();
    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `AI_Prompting_Lab_Report_${reportDraft.studentName.replace(/\s+/g, '_') || "Student"}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printReport = () => {
    onCompleteChecklist();
    window.print();
  };

  return (
    <div className="print-document-container bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-6">
      
      {/* Structural Header */}
      <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800/85 pb-4 gap-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-teal-400" />
          <h2 className="text-sm font-semibold tracking-wide uppercase text-slate-300">
            Interactive Report Compiler
          </h2>
        </div>

        {/* Editor vs preview Mode Selector */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab("edit")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all ${
              activeTab === "edit"
                ? "bg-slate-800 text-teal-300"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Document
          </button>
          <button
            onClick={() => setActiveTab("preview")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all ${
              activeTab === "preview"
                ? "bg-slate-800 text-teal-300"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Academia Preview
          </button>
        </div>
      </div>

      {/* Editor Panel */}
      <div className={`no-print ${activeTab === "edit" ? "block" : "hidden"}`}>
        <div className="space-y-5 text-xs text-slate-300">
          
          {/* Section: Academic Headers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
            <div className="space-y-1">
              <label className="text-slate-400 font-bold flex items-center gap-1">
                <User className="w-3 h-3 text-slate-500" /> Student Profile Name
              </label>
              <input
                type="text"
                value={reportDraft.studentName}
                onChange={(e) => handleTextChange("studentName", e.target.value)}
                placeholder="Enter your name (e.g. Z. Sean Abas)"
                className="w-full bg-slate-950 border border-slate-800 p-2 text-slate-200 rounded focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-bold flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-slate-500" /> Academics Course Name
              </label>
              <input
                type="text"
                value={reportDraft.courseName}
                onChange={(e) => handleTextChange("courseName", e.target.value)}
                placeholder="E.g., Agentic AI Concepts (Panaversity AI-101)"
                className="w-full bg-slate-950 border border-slate-800 p-2 text-slate-200 rounded focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          {/* Part 1 */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-slate-200 font-bold">1. What I Learned from the Lab Presentation</label>
              <span className="text-[10px] text-slate-500">Supports markdown descriptions</span>
            </div>
            <textarea
              value={reportDraft.learnedOverview}
              onChange={(e) => handleTextChange("learnedOverview", e.target.value)}
              rows={4}
              className="w-full bg-slate-950 border border-slate-800 p-3 text-slate-300 rounded focus:ring-1 focus:ring-teal-500 outline-none font-sans"
            />
          </div>

          {/* Part 2 */}
          <div className="space-y-1">
            <label className="text-slate-200 font-bold block">2. How My Prompting Capabilities Advanced</label>
            <textarea
              value={reportDraft.promptingImprovement}
              onChange={(e) => handleTextChange("promptingImprovement", e.target.value)}
              rows={4}
              className="w-full bg-slate-950 border border-slate-800 p-3 text-slate-300 rounded focus:ring-1 focus:ring-teal-500 outline-none font-sans"
            />
          </div>

          {/* Part 3 Techniques multi selector */}
          <div className="space-y-2 border-t border-slate-800/50 pt-4">
            <label className="text-slate-200 font-bold block">
              3. Select Techniques That Facilitated Higher Accuracy
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleTechniqueToggle("zeroShot")}
                className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
                  reportDraft.effectiveTechniques.zeroShot
                    ? "bg-teal-500/10 border-teal-500/40 text-teal-300"
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                }`}
              >
                {reportDraft.effectiveTechniques.zeroShot ? (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Zero-Shot Parser</div>
                  <div className="text-[9px] text-slate-400">Strict structural data extraction</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTechniqueToggle("fewShot")}
                className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
                  reportDraft.effectiveTechniques.fewShot
                    ? "bg-teal-500/10 border-teal-500/40 text-teal-300"
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                }`}
              >
                {reportDraft.effectiveTechniques.fewShot ? (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Few-Shot Mimicry</div>
                  <div className="text-[9px] text-slate-400">Context exemplars for brand voice</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTechniqueToggle("chainOfThought")}
                className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
                  reportDraft.effectiveTechniques.chainOfThought
                    ? "bg-teal-500/10 border-teal-500/40 text-teal-300"
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                }`}
              >
                {reportDraft.effectiveTechniques.chainOfThought ? (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Chain-of-Thought</div>
                  <div className="text-[9px] text-slate-400">Step-by-step mathematical trace</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTechniqueToggle("rolePlaying")}
                className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
                  reportDraft.effectiveTechniques.rolePlaying
                    ? "bg-teal-500/10 border-teal-500/40 text-teal-300"
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                }`}
              >
                {reportDraft.effectiveTechniques.rolePlaying ? (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">System Personas</div>
                  <div className="text-[9px] text-slate-400">Persistent constraints & styles</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTechniqueToggle("selfCorrection")}
                className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
                  reportDraft.effectiveTechniques.selfCorrection
                    ? "bg-teal-500/10 border-teal-500/40 text-teal-300"
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                }`}
              >
                {reportDraft.effectiveTechniques.selfCorrection ? (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Self-Correction</div>
                  <div className="text-[9px] text-slate-400">Multi-step drafting and critique</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTechniqueToggle("parameterTuning")}
                className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-all ${
                  reportDraft.effectiveTechniques.parameterTuning
                    ? "bg-teal-500/10 border-teal-500/40 text-teal-300"
                    : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                }`}
              >
                {reportDraft.effectiveTechniques.parameterTuning ? (
                  <CheckSquare className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Parameter Tuning</div>
                  <div className="text-[9px] text-slate-400">Temperature influence on randomness</div>
                </div>
              </button>
            </div>

            <div className="space-y-1 mt-2">
              <label className="text-slate-400 font-semibold block">Describe why these techniques helped most:</label>
              <textarea
                value={reportDraft.techniquesJustification}
                onChange={(e) => handleTextChange("techniquesJustification", e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 text-slate-300 rounded focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          {/* Part 4 Challenges && Solutions */}
          <div className="space-y-4 border-t border-slate-800/50 pt-4">
            <label className="text-slate-200 font-bold block">4. Challenges Faced & Practical Troubleshooting</label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Describe Challenges:</label>
                <textarea
                  value={reportDraft.challengesFaced}
                  onChange={(e) => handleTextChange("challengesFaced", e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 text-slate-300 rounded focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Describe Solutions Applied:</label>
                <textarea
                  value={reportDraft.solutionsApplied}
                  onChange={(e) => handleTextChange("solutionsApplied", e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 text-slate-300 rounded focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Panel (Aesthetic Academic Sheet styled element) */}
      <div className={`${activeTab === "preview" ? "block" : "hidden print:block"} space-y-6`}>
        <div className="text-[11px] text-slate-400 bg-teal-500/5 border border-teal-500/10 p-3 rounded-lg flex gap-2 no-print">
          <Info className="w-4 h-4 text-teal-400 shrink-0" />
          <span>This is a real-time, compiled scholarly representation of your final deliverable report document. Keep writing experiments in the Playground to populate the live Appendix logs table at the bottom of the page!</span>
        </div>

        <div className="print-document-sheet bg-white text-slate-900 rounded-xl p-8 border border-slate-200 shadow-2xl font-sans text-xs space-y-6 max-h-[640px] overflow-y-auto">
            {/* Header section styled elegantly */}
            <div className="border-b border-slate-200 pb-5 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                <div>
                  <span className="text-[9px] font-mono tracking-widest text-slate-500 font-bold uppercase">
                    LABORATORY DELIVERABLE REPORT
                  </span>
                  <h1 className="text-base font-extrabold text-slate-900 tracking-tight mt-1">
                    {reportDraft.labTitle}
                  </h1>
                </div>
                <div className="text-slate-500 text-right text-[10px] space-y-0.5">
                  <div className="flex gap-1.5 items-center justify-end">
                    <User className="w-3.5 h-3.5" />
                    <span className="font-semibold text-slate-800">{reportDraft.studentName || "Z. Sean Abas"}</span>
                  </div>
                  <div className="flex gap-1.5 items-center justify-end">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{reportDraft.courseName}</span>
                  </div>
                  <div className="flex gap-1.5 items-center justify-end">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Submitted: {reportDraft.submissionDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 1 */}
            <div className="space-y-1.5">
              <h3 className="font-bold text-[11px] tracking-wider text-teal-800 uppercase">
                1. Executive Summary & Key Theoretical Takeaways
              </h3>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                {reportDraft.learnedOverview}
              </p>
            </div>

            {/* Section 2 */}
            <div className="space-y-1.5">
              <h3 className="font-bold text-[11px] tracking-wider text-teal-800 uppercase">
                2. Comparative Analysis (Naive vs. Structured Formulations)
              </h3>
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                {reportDraft.promptingImprovement}
              </p>
            </div>

            {/* Section 3 */}
            <div className="space-y-2.5">
              <h3 className="font-bold text-[11px] tracking-wider text-teal-800 uppercase">
                3. High-Mastery Prompting Frameworks Evaluated
              </h3>
              <div className="grid grid-cols-2 gap-2 text-slate-800">
                {Object.entries(reportDraft.effectiveTechniques).map(([key, enabled]) => {
                  if (!enabled) return null;
                  let display = "";
                  if (key === "zeroShot") display = "Zero-Shot JSON Extraction";
                  if (key === "fewShot") display = "Few-Shot Corporate Realignment";
                  if (key === "chainOfThought") display = "Chain-of-Thought Logical Reasoning";
                  if (key === "rolePlaying") display = "System Role-play Constraints";
                  if (key === "selfCorrection") display = "Self-Correction Refinement Loop";
                  if (key === "parameterTuning") display = "Parameter Temperature Analysis";
                  return (
                    <div key={key} className="flex items-center gap-1.5 bg-slate-100 px-2 py-1.5 rounded text-[10px]">
                      <Check className="w-4 h-4 text-teal-600 shrink-0" />
                      <span className="font-semibold">{display}</span>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-1.5 mt-1">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap font-semibold italic text-[11px]">
                  Evaluator Note on Technique Advantages:
                </p>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap pl-2 border-l border-teal-500/20">
                  {reportDraft.techniquesJustification}
                </p>
              </div>
            </div>

            {/* Section 4 */}
            <div className="space-y-3">
              <h3 className="font-bold text-[11px] tracking-wider text-teal-800 uppercase">
                4. Operational Constraints & Troubleshooting
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-rose-50 border border-rose-100 p-2.5 rounded">
                  <span className="text-[9px] font-bold text-rose-800 uppercase tracking-wider block mb-1">
                    Friction Points Identified:
                  </span>
                  <p className="text-slate-700 font-mono text-[10px] leading-relaxed whitespace-pre-wrap">
                    {reportDraft.challengesFaced}
                  </p>
                </div>
                <div className="bg-teal-50 border border-teal-100 p-2.5 rounded">
                  <span className="text-[9px] font-bold text-teal-800 uppercase tracking-wider block mb-1">
                    Systematic Mitigations Done:
                  </span>
                  <p className="text-slate-700 font-mono text-[10px] leading-relaxed whitespace-pre-wrap">
                    {reportDraft.solutionsApplied}
                  </p>
                </div>
              </div>
            </div>

            {/* Dynamic Appendix of their live log executions! */}
            <div className="border-t border-slate-200 pt-5 space-y-3 bg-slate-50/50 p-4 rounded-lg">
              <h3 className="font-bold text-[11px] tracking-wider text-slate-800 uppercase">
                APPENDIX: Laboratory Experiment Logs Check (Live Workspace History)
              </h3>
              {experiments.length === 0 ? (
                <div className="text-[10px] text-slate-500 italic text-center p-3">
                  No playground runs executed this session. Run some predefined examples using the left-hand panel workspace to populate this real-time appendix logging table!
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-[10px] text-slate-700">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200">
                          <th className="p-2 border border-slate-200 text-left">Task</th>
                          <th className="p-2 border border-slate-200 text-left">Classification</th>
                          <th className="p-2 border border-slate-200 text-left">Class</th>
                          <th className="p-2 border border-slate-200 text-center">Temp</th>
                          <th className="p-2 border border-slate-200 text-right">Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {experiments.map((exp, i) => (
                          <tr key={exp.id} className="hover:bg-slate-50 border-b border-slate-200">
                            <td className="p-2 border border-slate-200 font-bold">{exp.taskTitle}</td>
                            <td className="p-2 border border-slate-200">{exp.technique}</td>
                            <td className="p-2 border border-slate-200 font-mono text-emerald-700">{exp.promptType}</td>
                            <td className="p-2 border border-slate-200 text-center font-mono">{exp.temperature}</td>
                            <td className="p-2 border border-slate-200 text-right text-slate-500">{exp.timestamp}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Render the latest response beautifully */}
                  <div className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-[9px] space-y-1 border border-slate-800 max-h-[220px] overflow-y-auto">
                    <span className="text-slate-400 font-bold text-[8px] tracking-wider uppercase block border-b border-slate-800 pb-1 mb-1 bg-slate-950 px-2 py-1 rounded">
                      LATEST RUN OUTPUT LOGGED IN appendix:
                    </span>
                    <pre className="whitespace-pre-wrap leading-relaxed px-1">
                      {experiments[experiments.length - 1]?.responseOutput || "Latest output response stream."}
                    </pre>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      {/* Downloader export panel */}
      <div className="no-print flex flex-col gap-4 border-t border-slate-800/85 pt-4">
        <div className="text-[11px] text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800/60 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <span>
            <strong>Academic Submission Guideline:</strong> Export your report as a beautifully typeset <strong>academic PDF</strong> by hitting "Print / PDF Export" (select "Save to PDF" in the destination options). For automatic LMS grading or text upload, download as a structured plain text file or compile markdown.
          </span>
        </div>
        
        <div className="flex flex-col sm:flex-row flex-wrap gap-2 justify-between">
          <div className="flex gap-2">
            <button
              onClick={copyToClipboard}
              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
              title="Copy markdown content to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  Copied Markdown!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  Copy Markdown
                </>
              )}
            </button>
            
            <button
              onClick={downloadReportFile}
              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
              title="Download report file in standard Markdown (.md) format"
            >
              <Download className="w-4 h-4 text-slate-400" />
              Download .md
            </button>

            <button
              onClick={downloadTextReport}
              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
              title="Download report structured as formatted plaintext (.txt) for school submissions"
            >
              <FileText className="w-4 h-4 text-teal-400" />
              Download .txt
            </button>
          </div>

          <button
            onClick={printReport}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-teal-500/10 cursor-pointer"
            title="Launch print dialog to output or download high-fidelity academic PDF"
          >
            <Printer className="w-4 h-4" />
            Print / PDF Export
          </button>
        </div>
      </div>

    </div>
  );
}
