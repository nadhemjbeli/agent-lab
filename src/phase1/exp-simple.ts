// exp-simple.ts: a simpler way to run the Step 3 experiments.
//
// HOW TO USE
//   1. Change ONE thing in the SETTINGS block below.
//   2. Run:  npx tsx --env-file=.env src/phase1/exp-simple.ts
//   3. Read the output and compare it with your table in notes/phase-01.md.
//
// Each run costs 1 API call (2 if ROUND_TRIP is true). Wait a minute after a 429 or 503.

import { GoogleGenAI, FunctionCallingConfigMode, type FunctionDeclaration } from '@google/genai';

// ─── 1. SETTINGS (change one at a time) ──────────────────────────────────────

// Table rows "AUTO", "ANY", "NONE": pick one.
//   AUTO = the model decides whether to call a function
//   ANY  = the model MUST call a function
//   NONE = the model may NOT call a function
const MODE = FunctionCallingConfigMode.ANY; // AUTO | ANY | NONE

// Table row "a question that needs no tool": swap in 'What is the capital of France?'
const QUESTION = 'Dim the lights so the room feels cozy and warm.';

// Table row "the function returns an error message":
//   set ROUND_TRIP to true, MODE to ANY (so a call is guaranteed),
//   and use the error RESULT below instead of the normal one.
const ROUND_TRIP = true; // false = stop after the first request
const RESULT = { output: 'Lights set to brightness 30, warm' };
// const RESULT = { error: 'Light controller is offline' };

// ─── 2. SETUP (same as playground.ts) ────────────────────────────────────────

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
const model = process.env.GEMINI_MODEL as string;

// ─── 3. THE TOOL DEFINITION (what the model is allowed to see of your code) ──

const controlLight: FunctionDeclaration = {
  name: 'controlLight',
  // Table row "delete the description": your declaration has no description.
  // Uncomment the next line to ADD one, then compare the arguments the model picks.
  // description: 'Set the brightness (0-100) and colour temperature of the room lights.',
  parametersJsonSchema: {
    type: 'object',
    properties: {
      brightness: { type: 'number' },
      colorTemperature: { type: 'string' },
    },
    required: ['brightness', 'colorTemperature'],
  },
};

// ─── 4. REQUEST 1: the question plus the tool definition ─────────────────────

const response = await ai.models.generateContent({
  model,
  contents: QUESTION,
  config: {
    toolConfig: { functionCallingConfig: { mode: MODE } },
    tools: [{ functionDeclarations: [controlLight] }],
  },
});

// ─── 5. READ THE REPLY: did the model call a function, or answer in text? ────

// A function call: an array with name, args and id. Or undefined if there was none.
console.log('functionCalls:', response.functionCalls);
// A text answer: a string. Or undefined if the reply was a function call.
// (The SDK may print a "non-text parts" warning here when it was a function call. That is harmless.)
console.log('text:', response.text);

// ─── 6. REQUEST 2 (only if ROUND_TRIP is true): send the result back ─────────

if (ROUND_TRIP) {
  const modelContent = response.candidates?.[0]?.content; // the model's reply, exactly as returned
  const call = response.functionCalls?.[0];

  if (!modelContent || !call?.name || !call.id) {
    console.log('The model made no function call, so there is nothing to answer. Try MODE = ANY.');
  } else {
    const finalResponse = await ai.models.generateContent({
      model,
      contents: [
        // entry 1: the question
        { role: 'user', parts: [{ text: QUESTION }] },
        // entry 2: the model's own reply, with the call
        modelContent,
        // entry 3: the result of the call, matched by id
        { role: 'user', parts: [{ functionResponse: { name: call.name, id: call.id, response: RESULT } }] },
      ],
      config: { tools: [{ functionDeclarations: [controlLight] }] },
    });

    console.log('--- after sending the result back ---');
    console.log('functionCalls:', finalResponse.functionCalls);
    console.log('text:', finalResponse.text);
  }
}
