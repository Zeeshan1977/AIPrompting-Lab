/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CheckCircle2, Circle, AlertCircle, Award } from "lucide-react";
import { LabChecklistItem } from "../types";
import { motion } from "motion/react";

interface ChecklistProgressProps {
  checklist: LabChecklistItem[];
}

export default function ChecklistProgress({ checklist }: ChecklistProgressProps) {
  const completedCount = checklist.filter((item) => item.completed).length;
  
  const totalCount = checklist.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xs font-bold tracking-wider uppercase text-slate-500">
            Prompting Efficiency tracker
          </h2>
        </div>
        <span className="text-xs font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-md font-bold">
          {completedCount} of {totalCount} Completed
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs text-slate-500 mb-1.5 font-medium">
          <span>Overall Lab Precision Score</span>
          <span className="font-mono font-bold text-indigo-650">{progressPercent}%</span>
        </div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400"
            style={{ width: `${progressPercent}%` }}
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Objectives List */}
      <div className="space-y-2.5">
        {checklist.map((item) => (
          <div
            key={item.id}
            className={`flex items-start gap-3.5 p-3 rounded-xl transition-all border ${
              item.completed 
                ? "bg-emerald-50/40 border-emerald-200/60 text-slate-700" 
                : "bg-slate-50/50 border-slate-200/80 text-slate-650"
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {item.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <Circle className="w-4 h-4 text-slate-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className={`text-xs font-bold ${item.completed ? "text-emerald-800 line-through" : "text-slate-800"}`}>
                  {item.title}
                </h3>
              </div>
              <p className="text-[11px] text-slate-505 leading-relaxed mt-0.5">
                {item.description}
              </p>
              {!item.completed && (
                <div className="flex items-center gap-1.5 mt-2 text-[10px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 max-w-max">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span className="truncate font-medium">Required: {item.actionRequired}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
