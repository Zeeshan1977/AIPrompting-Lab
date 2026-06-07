/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LabExample {
  id: string;
  title: string;
  technique: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  naivePrompt: string;
  optimizedPrompt: string;
  conceptLearned: string;
  defaultTemp: number;
  defaultSystemInstruction?: string;
  suggestedVariables?: { name: string; placeholder: string; defaultValue: string }[];
}

export interface PromptExperiment {
  id: string;
  taskTitle: string;
  technique: string;
  promptType: "naive" | "optimized" | "custom";
  promptText: string;
  systemInstruction?: string;
  temperature: number;
  responseOutput?: string;
  timestamp: string;
}

export interface LabChecklistItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  actionRequired: string;
}

export interface ReportDraft {
  studentName: string;
  labTitle: string;
  courseName: string;
  submissionDate: string;
  learnedOverview: string;
  promptingImprovement: string;
  effectiveTechniques: {
    zeroShot: boolean;
    fewShot: boolean;
    chainOfThought: boolean;
    rolePlaying: boolean;
    selfCorrection: boolean;
    parameterTuning: boolean;
  };
  techniquesJustification: string;
  challengesFaced: string;
  solutionsApplied: string;
}
