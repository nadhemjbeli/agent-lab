import { GoogleGenAI, FunctionCallingConfigMode } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
const model = process.env.GEMINI_MODEL as string;
const name = process.argv[2];
console.log('experiment name:', name);

const Q = 'Dim the lights so the room feels cozy and warm.';
const NOFIT = 'What is the capital of France?';

const decl: any = {
  name: 'controlLight',
  parametersJsonSchema: {
    type: 'object',
    properties: { brightness: { type: 'number' }, colorTemperature: { type: 'string' } },
    required: ['brightness', 'colorTemperature'],
  },
};
const declDesc = { ...decl, description: 'Set the brightness (0-100) and colour temperature of the room lights.' };

function cfg(mode: FunctionCallingConfigMode, d: any = decl, withTools = true) {
  const functionCallingConfig: any = { mode };
  if (mode === FunctionCallingConfigMode.ANY) functionCallingConfig.allowedFunctionNames = ['controlLight'];
  return {
    ...(withTools ? { toolConfig: { functionCallingConfig }, tools: [{ functionDeclarations: [d] }] } : {}),
  };
}

function show(label: string, r: any) {
  const parts = r.candidates?.[0]?.content?.parts ?? [];
  const text = parts.filter((p: any) => p.text).map((p: any) => p.text).join('');
  console.log(`--- ${label}`);
  console.log('functionCalls:', JSON.stringify(r.functionCalls));
  console.log('text:', JSON.stringify(text));
  console.log('finishReason:', r.candidates?.[0]?.finishReason);
}

async function first(question: string, mode: FunctionCallingConfigMode, d: any = decl) {
  return ai.models.generateContent({ model, contents: question, config: cfg(mode, d) });
}

async function second(r: any, resp: any, opts: { id?: string; skipModel?: boolean; tools?: boolean } = {}) {
  const modelContent = r.candidates[0].content;
  const call = r.functionCalls[0];
  const contents: any[] = [{ role: 'user', parts: [{ text: Q }] }];
  if (!opts.skipModel) contents.push(modelContent);
  contents.push({ role: 'user', parts: [{ functionResponse: { name: call.name, id: opts.id ?? call.id, response: resp } }] });
  return ai.models.generateContent({
    model,
    contents,
    config: opts.tools === false ? {} : { tools: [{ functionDeclarations: [decl] }] },
  });
}

async function main() {
  const A = FunctionCallingConfigMode.AUTO;
  const ANY = FunctionCallingConfigMode.ANY;
  const NONE = FunctionCallingConfigMode.NONE;
  switch (name) {
    case 'auto': show('AUTO, dimming question', await first(Q, A)); break;
    case 'none': show('NONE, dimming question', await first(Q, NONE)); break;
    case 'auto-nofit': show('AUTO, capital of France', await first(NOFIT, A)); break;
    case 'any-nofit': show('ANY, capital of France', await first(NOFIT, ANY)); break;
    case 'desc': show('AUTO + description, dimming question', await first(Q, A, declDesc)); break;
    case 'error': {
      const r = await first(Q, ANY);
      show('first', r);
      show('second (error result)', await second(r, { error: 'Light controller is offline' }));
      break;
    }
    case 'notools2': {
      const r = await first(Q, ANY);
      show('first', r);
      show('second WITHOUT tools', await second(r, { output: 'Lights set to brightness 30, warm' }, { tools: false }));
      break;
    }
    case 'wrongid': {
      const r = await first(Q, ANY);
      show('first', r);
      show('second with WRONG id', await second(r, { output: 'Lights set to brightness 30, warm' }, { id: 'call_wrong' }));
      break;
    }
    case 'noentry2': {
      const r = await first(Q, ANY);
      show('first', r);
      show('second WITHOUT entry 2', await second(r, { output: 'Lights set to brightness 30, warm' }, { skipModel: true }));
      break;
    }
    default: console.log('unknown experiment');
  }
}

main().catch((e) => { console.log('ERROR:', e?.status, String(e?.message).slice(0, 400)); });
