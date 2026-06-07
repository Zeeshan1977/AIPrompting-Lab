/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LabExample, LabChecklistItem, ReportDraft } from "./types";

export const DEFAULT_LAB_EXAMPLES: LabExample[] = [
  {
    id: "ex_zero_shot",
    title: "Zero-Shot Sentiment & Data Extraction",
    technique: "Zero-Shot Prompting",
    difficulty: "Beginner",
    description: "Instructs the AI to perform structured categorization and data extraction immediately without looking at any prior input-output training patterns. Ideal when standard classes are clear.",
    naivePrompt: "Tell me what the sentiment of this review is: 'The camera was pretty good, but the battery died in 20 minutes. Totally ruined my day.' Also tell me the product mentioned.",
    optimizedPrompt: `Analyze the user review below and extract critical insights. 

Return your response strictly in the following JSON template format:
{
  "sentiment": "[Positive, Negative, or Neutral]",
  "product_category": "[One word category]",
  "pros": ["list item 1", "list item 2"],
  "cons": ["list item 1"],
  "primary_deal_breaker": "[Brief explanation of the core failure]"
}

Do not include any conversational pleasantries or additional words before or after the JSON.

Review to analyze: "The camera was pretty good, but the battery died in 20 minutes. Totally ruined my day."`,
    conceptLearned: "Defining a exact JSON template structure and output boundaries in a zero-shot prompt forces accuracy and prevents conversational word bloat.",
    defaultTemp: 0.1,
  },
  {
    id: "ex_few_shot",
    title: "Few-Shot Corporate Voice Tone Alignment",
    technique: "Few-Shot Prompting",
    difficulty: "Intermediate",
    description: "Provides explicit input-output pairs to train the AI's response pattern, categorization, and tone. Vital for specialized tasks or writing in a brand-aligned voice.",
    naivePrompt: "Categorize this support ticket and make a quick direct reply supporting them: 'My package hasn't arrived yet. It was supposed to list as delivered yesterday! This is unacceptable!'",
    optimizedPrompt: `Classify the incoming support queries by high-level category, urgency rating, and generate our signature friendly yet efficient brand response templates. 

Review the historical examples below to align on tone:

### EXAMPLE 1
User Query: "The app keeps crashing as soon as I click checkout. Help!"
Classification: checkout_crash
Urgency: CRITICAL
Response Draft: "Oh no! We're incredibly sorry for that disruption. That is definitely not the smooth checkout we strive for. Our mobile development guild has been alerted and is patching this checkout crash right now. We expect normal service is restored within 1 hour."
---
### EXAMPLE 2
User Query: "Can I update my delivery address? I ordered my items about 15 minutes ago."
Classification: shipping_destination_update
Urgency: MEDIUM
Response Draft: "Thanks for reaching out! Yes, you absolute can. Since your order was placed under 30 minutes ago, our logistics desk has halted the dispatch queue to update your delivery destination. You will see the revised address on your tracking dashboard shortly!"
---
### TARGET DATA
User Query: "My package hasn't arrived yet. It was supposed to list as delivered yesterday! This is unacceptable!"
Classification: [Fill Classification]
Urgency: [Fill Urgency]
Response Draft: [Fill Response Draft]`,
    conceptLearned: "Example-driven prompts are extremely helpful for tone mimicking, structure matching, and training the LLM in domain-dependent behaviors.",
    defaultTemp: 0.7,
  },
  {
    id: "ex_cot",
    title: "Chain-of-Thought (CoT) Logic Solving",
    technique: "Chain-of-Thought",
    difficulty: "Intermediate",
    description: "Guides the AI through explicit reasoning tracks first, decomposing multi-layered logic into micro-steps. This minimizes logical leaps and mathematical errors.",
    naivePrompt: "If John has 3 boxes. Each box has 4 blue balls and 2 red balls. He takes out 1 blue ball from box 1, and 2 red balls from box 2. How many blue and red balls does he have left in total?",
    optimizedPrompt: `Solve the following logic word-problem by constructing a clean, chronological calculation trace. 

Break down your thoughts step-by-step:
1. Set up the starting inventory (summarize the number of boxes, and original items per box).
2. Compute the initial collective totals of all blue balls and all red balls.
3. List the removal events: subtract items from their respective boxes and calculate the new box-by-box count.
4. Calculate and clearly state the total remaining quantities of each color in the final summary.

Problem: If John has 3 boxes. Each box has 4 blue balls and 2 red balls. He takes out 1 blue ball from box 1, and 2 red balls from box 2. How many blue and red balls does he have left in total?`,
    conceptLearned: "Directing the model to write out the mathematical/logical track sequentially prevents calculations from getting muddied or summarized incorrectly.",
    defaultTemp: 0.2,
  },
  {
    id: "ex_system_instruction",
    title: "System Roleplaying & Constraints Guard",
    technique: "System Customization",
    difficulty: "Advanced",
    description: "Demonstrates the power of System Instructions. System-level directives are persistent, and have highest authority to restrain conversational urges or enforce standard constraints.",
    naivePrompt: "Act as an extreme tech translator. Translate this sentence to simple terminology: 'Ensure you mount the persistent volume claims on the statefulset before deploying.'" ,
    optimizedPrompt: "Translate this sentence to a layperson simple explanation: 'Ensure you mount the persistent volume claims on the statefulset before deploying.'",
    conceptLearned: "System Roles provide persistent operational guidelines. An LLM restricted via System boundaries responds with precise persona obedience.",
    defaultTemp: 0.4,
    defaultSystemInstruction: "You are an ELI5 (Explain Like I'm 5) translator specifically tailored for young children. You explain modern server cloud concepts using everyday playground toys (like swings, blocks, and sandbox containers). You must ONLY explain using this childish visual framing, starting with 'Gather round the sandbox, kiddo!'. Max 3 short sentences. No technical talk.",
  },
  {
    id: "ex_metacognition",
    title: "Critique-Driven Self-Correction",
    technique: "Self-Correction",
    difficulty: "Advanced",
    description: "Commands the AI to formulate an initial draft, thoroughly critique its own work for tropes/cliches, and compile a corrected version. Delivers outstanding quality.",
    naivePrompt: "Write a tagline for a learning app centered around artificial intelligence.",
    optimizedPrompt: `Design a product tagline for a modern AI-focused online academy named 'Panaversity'.

Execute this using a multi-step cognitive pipeline:

1. DRAFT PHASE: Write 3 candidate taglines. Each tagline should highlight the contrast between traditional study models and future intelligence era.
2. CRITIQUE PHASE: Carefully evaluate each candidate tagline. Critically grade them on readability, hype-meters, or generic marketing jargon (e.g., discard typical cliches like 'Unlock Your Potential', 'Empower Your Future', or 'Next Generation').
3. REVISION PHASE: Choose the strongest concept based on your critique, eliminate identified flaws, and polish it. 

Present your final outcome clearly with the headers: "### Initial Drafts", "### Self-Correction & Critique", and "### Decisive Tagline".`,
    conceptLearned: "Self-evaluation loops split creative planning from refinement, mirroring professional human design pipelines and increasing output polish.",
    defaultTemp: 0.8,
  }
];

export const INITIAL_CHECKLIST: LabChecklistItem[] = [
  {
    id: "chk_zero_shot",
    title: "1. Zero-Shot Testing",
    description: "Run and compare raw and optimized Zero-Shot prompts to look at classification differences.",
    completed: false,
    actionRequired: "Execute Zero-Shot example of review sentiment parsing."
  },
  {
    id: "chk_few_shot",
    title: "2. Exemplar Practice",
    description: "Deploy Few-Shot demonstration structures to teach corporate tone and urgency tags.",
    completed: false,
    actionRequired: "Execute Few-Shot tone classification."
  },
  {
    id: "chk_cot",
    title: "3. Trace Reasoning",
    description: "Test Step-by-Step Chain-of-Thought (CoT) rules on logic/math problems.",
    completed: false,
    actionRequired: "Run calculated logic and verify correctness."
  },
  {
    id: "chk_parameters",
    title: "4. Parameter Tuning",
    description: "Adjust temperature values (low vs. high) and examine output variation.",
    completed: false,
    actionRequired: "Run a prompt with temperature < 0.2 and then run another with temperature > 0.8."
  },
  {
    id: "chk_report_write",
    title: "5. Build Deliverable Report",
    description: "Assemble findings, explain solved constraints, and prepare structural markdown.",
    completed: false,
    actionRequired: "Fill out report panels and verify export compilation."
  }
];

export const INITIAL_REPORT_DRAFT: ReportDraft = {
  studentName: "",
  labTitle: "AI Prompting in 2026: Modern Frameworks & Practical Laboratory",
  courseName: "Agentic AI Concepts (Panaversity AI-101)",
  submissionDate: new Date().toISOString().split('T')[0],
  learnedOverview: "During this laboratory exploration, I engaged with modern systematic prompting techniques including zero-shot JSON validation, contextual few-shot voice alignment, and structured reasoning pathways (Chain-of-Thought). I discovered that prompt engineering is not just simple natural language instructions, but rather configuring predictable system interfaces for generative processes.",
  promptingImprovement: "My prompting evolved from conversational requests into precise structural schemas. Previously, I asked general requests like 'Tell me what this review means.' In the lab, I migrated toward structural wrappers: defining exact JSON responses, injecting explicit exemplars to preserve formatting, and enforcing rigorous logical steps before final summaries.",
  effectiveTechniques: {
    zeroShot: true,
    fewShot: true,
    chainOfThought: true,
    rolePlaying: true,
    selfCorrection: false,
    parameterTuning: false,
  },
  techniquesJustification: "Chain-of-Thought (CoT) and Few-Shot learning provided the most significant quality improvements. Few-shot guidelines stabilized tone across diverse categorizations, ensuring brand consistency. CoT pathways eliminated math errors by enforcing computational traces, making complex calculations highly reliable.",
  challengesFaced: "1. Conversational Bloat: The model often added conversational preamble when simple JSON lists were desired.\n2. Inconsistent Output Formats: Schema violations occurred under high temperatures during zero-shot testing.\n3. Logic Blindspots in multi-factor situations.",
  solutionsApplied: "1. Implemented strict System Instructions and sandbox rules preventing pleasantries.\n2. Enforced precise template variables and schema outlines.\n3. Decreased temperature parameter down to 0.1 for high-determinism formatting requests, and structured reasoning loops (drafting -> critique -> correction)."
};
