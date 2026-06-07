/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Play, Sparkles, AlertTriangle, ShieldCheck, HelpCircle, 
  Settings, Save, BookOpen, RefreshCw, CheckCircle, Copy
} from "lucide-react";
import { DEFAULT_LAB_EXAMPLES } from "../data";
import { LabExample, PromptExperiment } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface PlaygroundProps {
  onRecordExperiment: (exp: PromptExperiment) => void;
  onCompleteObjective: (objectiveId: string) => void;
  onCheckTemperatureTuning: () => void;
}

export default function Playground({ 
  onRecordExperiment, 
  onCompleteObjective,
  onCheckTemperatureTuning
}: PlaygroundProps) {
  // Predefined selections
  const [selectedExample, setSelectedExample] = useState<LabExample>(DEFAULT_LAB_EXAMPLES[0]);
  const [useNaivePrompt, setUseNaivePrompt] = useState<boolean>(false);
  
  // Custom states
  const [promptText, setPromptText] = useState<string>(selectedExample.optimizedPrompt);
  const [systemInstruction, setSystemInstruction] = useState<string>(selectedExample.defaultSystemInstruction || "");
  const [temperature, setTemperature] = useState<number>(selectedExample.defaultTemp);
  const [modelName, setModelName] = useState<string>("gemini-3.5-flash");

  // Output response states
  const [naiveOutput, setNaiveOutput] = useState<string>("");
  const [optimizedOutput, setOptimizedOutput] = useState<string>("");
  const [customOutput, setCustomOutput] = useState<string>("");
  const [loading, setLoading] = useState<"naive" | "optimized" | "custom" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load selected predefined task values
  useEffect(() => {
    setPromptText(useNaivePrompt ? selectedExample.naivePrompt : selectedExample.optimizedPrompt);
    setSystemInstruction(selectedExample.defaultSystemInstruction || "");
    setTemperature(selectedExample.defaultTemp);
    setErrorMsg(null);
  }, [selectedExample, useNaivePrompt]);

  const runPromptGeneration = async (type: "naive" | "optimized" | "custom") => {
    setLoading(type);
    setErrorMsg(null);

    let finalPrompt = promptText;
    let finalSysInstruction = systemInstruction;

    if (type === "naive") {
      finalPrompt = selectedExample.naivePrompt;
      finalSysInstruction = ""; // Naive prompts typically have no guard rails!
    } else if (type === "optimized") {
      finalPrompt = selectedExample.optimizedPrompt;
      finalSysInstruction = selectedExample.defaultSystemInstruction || "";
    }

    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          systemInstruction: finalSysInstruction || undefined,
          temperature: temperature,
          model: modelName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed server execution query.");
      }

      const data = await response.json();
      const outputText = data.text || "No output returned.";

      if (type === "naive") {
        setNaiveOutput(outputText);
      } else if (type === "optimized") {
        setOptimizedOutput(outputText);
      } else {
        setCustomOutput(outputText);
      }

      // Record logs
      const recorded: PromptExperiment = {
        id: "exp_" + Date.now(),
        taskTitle: selectedExample.title,
        technique: selectedExample.technique,
        promptType: type,
        promptText: finalPrompt,
        systemInstruction: finalSysInstruction || undefined,
        temperature: temperature,
        responseOutput: outputText,
        timestamp: new Date().toLocaleTimeString(),
      };

      onRecordExperiment(recorded);

      // Auto check dynamic objectives completes!
      if (selectedExample.id === "ex_zero_shot" && type === "optimized") {
        onCompleteObjective("chk_zero_shot");
      } else if (selectedExample.id === "ex_few_shot" && type === "optimized") {
        onCompleteObjective("chk_few_shot");
      } else if (selectedExample.id === "ex_cot" && type === "optimized") {
        onCompleteObjective("chk_cot");
      }

      // Check temperature variance
      onCheckTemperatureTuning();

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred connecting to the server.");
    } finally {
      setLoading(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      
      {/* Examples Selection Panel */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xs font-bold tracking-wider uppercase text-slate-500">
              Lab Practical Exercises
            </h2>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Pick any core technique</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {DEFAULT_LAB_EXAMPLES.map((ex) => {
            const isActive = selectedExample.id === ex.id;
            return (
              <button
                key={ex.id}
                onClick={() => {
                  setSelectedExample(ex);
                  setUseNaivePrompt(false);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-lg text-left transition-all border ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200"
                }`}
              >
                <div className="truncate">{ex.technique}</div>
                <div className="text-[9px] text-slate-400 font-normal truncate mt-0.5">{ex.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Example Details Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3">
        <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              {selectedExample.title}
            </h3>
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono border font-bold ${
              selectedExample.difficulty === "Beginner" 
                ? "bg-sky-50 text-sky-700 border-sky-200"
                : selectedExample.difficulty === "Intermediate"
                ? "bg-yellow-50 text-yellow-800 border-yellow-200"
                : "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200"
            }`}>
              {selectedExample.difficulty}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
            {selectedExample.description}
          </p>
          <div className="mt-2 text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 inline-block px-2.5 py-1 rounded-md font-medium">
            <span className="font-bold">Core Takeaway:</span> {selectedExample.conceptLearned}
          </div>
        </div>
      </div>

      {/* Naive vs Optimized Prompt Toggles */}
      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
        <label className="text-xs text-slate-500 font-bold mb-2 block">
          Select Draft Template:
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => setUseNaivePrompt(true)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
              useNaivePrompt
                ? "bg-rose-50 text-rose-700 border-rose-200 shadow-sm"
                : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Naive / Unoptimized Prompt
          </button>
          <button
            onClick={() => setUseNaivePrompt(false)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
              !useNaivePrompt
                ? "bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm"
                : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Optimized Prompt
          </button>
        </div>
      </div>

      {/* Main Text Customizers block */}
      <div className="space-y-4">
        
        {/* System Instructions Panel */}
        {(selectedExample.defaultSystemInstruction || systemInstruction) && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-705 font-bold flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5 text-indigo-600" />
                System Instructions (Active constraints guidelines)
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Governs baseline LLM behavior</span>
            </div>
            <textarea
              className="w-full text-xs font-mono bg-slate-900 border border-slate-950 rounded-lg p-3 text-emerald-450 focus:ring-1 focus:ring-indigo-500 focus:outline-none min-h-[50px] shadow-inner"
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              placeholder="Inject a custom chatbot identity, tone constraint, or JSON outline rules here..."
            />
          </div>
        )}

        {/* Input Prompter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-700 font-bold">
              Prompt Input Text
            </span>
            <button
              onClick={() => {
                setPromptText(useNaivePrompt ? selectedExample.naivePrompt : selectedExample.optimizedPrompt);
              }}
              className="text-[10px] hover:text-indigo-600 text-slate-500 flex items-center gap-1 font-semibold"
              title="Re-load current template contents"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Template
            </button>
          </div>
          <textarea
            className="w-full text-xs font-mono bg-slate-100 border border-slate-200 rounded-lg p-3 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 focus:outline-none min-h-[140px]"
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Edit, tweak or type custom instructions here..."
          />
        </div>

        {/* Configurations grid (Model & Temperature) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-200 rounded-xl">
          {/* Temperature Slider */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-700 font-semibold flex items-center gap-1">
                Temperature Tuning
                <span className="text-[10px] font-mono bg-indigo-50 text-indigo-750 px-1.5 py-0.2 rounded font-bold border border-indigo-200">
                  {temperature}
                </span>
              </span>
              <span className="text-[10px] text-slate-500">
                {temperature < 0.3 ? "Highly Deterministic" : temperature < 0.7 ? "Balanced Output" : "Highly Creative"}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full h-1 bg-slate-250 rounded-lg appearance-none cursor-pointer accent-indigo-650"
            />
            <div className="flex justify-between text-[8px] text-slate-505 font-mono">
              <span>0.0 (Repeatable JSON)</span>
              <span>0.5 (Balanced)</span>
              <span>1.0 (Creative Writer)</span>
            </div>
          </div>

          {/* Model selection */}
          <div className="space-y-1">
            <label className="text-xs text-slate-700 font-semibold block">
              Active Gemini Architecture
            </label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full text-xs font-mono bg-white border border-slate-200 rounded-lg p-2 text-slate-700 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="gemini-3.5-flash">gemini-3.5-flash (Default & Recommended)</option>
              <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra Low Latency)</option>
            </select>
          </div>
        </div>

        {/* Action button triggers */}
        <div className="flex flex-col md:flex-row gap-2">
          {/* Naive test trigger */}
          <button
            onClick={() => runPromptGeneration("naive")}
            disabled={loading !== null}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-lg flex items-center justify-center gap-2 border transition-all ${
              loading === "naive"
                ? "bg-rose-100 text-rose-500 border-rose-300 cursor-not-allowed"
                : "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 shadow-sm"
            }`}
          >
            <AlertTriangle className={`w-4 h-4 ${loading === "naive" ? "animate-spin" : ""}`} />
            {loading === "naive" ? "Running Naive..." : "Run Predefined Naive"}
          </button>

          {/* Optimized state trigger */}
          <button
            onClick={() => runPromptGeneration("optimized")}
            disabled={loading !== null}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-lg flex items-center justify-center gap-2 border transition-all ${
              loading === "optimized"
                ? "bg-indigo-300 text-white border-transparent cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-755 hover:bg-indigo-700 text-white border-transparent shadow shadow-indigo-100"
            }`}
          >
            <Sparkles className={`w-4 h-4 ${loading === "optimized" ? "animate-spin" : ""}`} />
            {loading === "optimized" ? "Running Optimized..." : "Run Predefined Optimized"}
          </button>

          {/* Custom trigger */}
          <button
            onClick={() => runPromptGeneration("custom")}
            disabled={loading !== null}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-lg flex items-center justify-center gap-2 border transition-all ${
              loading === "custom"
                ? "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed"
                : "bg-slate-150 bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300 shadow-sm"
            }`}
          >
            <Play className={`w-4 h-4 ${loading === "custom" ? "animate-spin" : ""}`} />
            {loading === "custom" ? "Executing Custom..." : "Execute Current Custom"}
          </button>
        </div>
      </div>

      {/* Error Output Frame */}
      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-205 rounded-xl text-rose-800 text-xs flex gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Comparison Workspace Console */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
          Execution Feedback Terminal
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Naive Box Console */}
          <div className="flex flex-col bg-slate-900 rounded-xl border border-slate-950 overflow-hidden shadow">
            <div className="bg-rose-950/20 px-3 py-2 border-b border-rose-900/10 flex justify-between items-center text-[10px] font-semibold text-rose-450 tracking-wider font-mono">
              <span>NAIVE PROMPT RESULT</span>
              {naiveOutput && (
                <button
                  onClick={() => copyToClipboard(naiveOutput)}
                  className="hover:text-white"
                  title="Copy result"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="p-3.5 font-mono text-[11px] leading-relaxed text-slate-300 min-h-[140px] max-h-[250px] overflow-y-auto whitespace-pre-wrap">
              {naiveOutput ? (
                naiveOutput
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 gap-1.5 text-center px-4 py-8">
                  <HelpCircle className="w-4 h-4 text-rose-500/40" />
                  <span>Execute Naive to watch generic outputs</span>
                </div>
              )}
            </div>
          </div>

          {/* Optimized Output Console */}
          <div className="flex flex-col bg-slate-900 rounded-xl border border-slate-950 overflow-hidden shadow">
            <div className="bg-indigo-950/20 px-3 py-2 border-b border-indigo-900/10 flex justify-between items-center text-[10px] font-semibold text-indigo-400 tracking-wider font-mono">
              <span>OPTIMIZED PROMPT RESULT</span>
              {optimizedOutput && (
                <button
                  onClick={() => copyToClipboard(optimizedOutput)}
                  className="hover:text-white"
                  title="Copy result"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="p-3.5 font-mono text-[11px] leading-relaxed text-emerald-400 min-h-[140px] max-h-[250px] overflow-y-auto whitespace-pre-wrap">
              {optimizedOutput ? (
                optimizedOutput
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 gap-1.5 text-center px-4 py-8">
                  <HelpCircle className="w-4 h-4 text-indigo-505 text-indigo-400/40" />
                  <span>Execute Optimized to verify strict template compliance</span>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Custom run console (if any executes custom parameters outside standard ranges) */}
        {customOutput && (
          <div className="flex flex-col bg-slate-900 rounded-xl border border-slate-950 overflow-hidden mt-2 shadow">
            <div className="bg-slate-950/40 px-3 py-2 border-b border-slate-800/10 flex justify-between items-center text-[10px] font-semibold text-teal-400 tracking-wider font-mono">
              <span>CUSTOM PROMPT RESULT</span>
              <button
                onClick={() => copyToClipboard(customOutput)}
                className="hover:text-white"
                title="Copy result"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-3.5 font-mono text-[11px] leading-relaxed text-slate-350 min-h-[100px] max-h-[250px] overflow-y-auto whitespace-pre-wrap">
              {customOutput}
            </div>
          </div>
        )}

        {/* Helpful parameter comparison educational footer */}
        <div className="text-[10px] text-slate-500 text-center bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <span className="font-semibold text-indigo-600">Lab Observation Tips:</span> Observe how the Optimized model outputs format correctly to your needs vs. how Naive model outputs often hallucinate extra text, fail formatting parsing constraints, or fail critical logic chains.
        </div>

      </div>

    </div>
  );
}
