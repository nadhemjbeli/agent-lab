import {GoogleGenAI, FunctionCallingConfigMode, type FunctionDeclaration, Type} from '@google/genai';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY as string;
const GEMINI_MODEL = process.env.GEMINI_MODEL as string;
async function main() {
  const controlLightDeclaration: FunctionDeclaration = {
    name: 'controlLight',
    parametersJsonSchema: {
      type: 'object',
      properties:{
        brightness: {
          type:'number',
        },
        colorTemperature: {
          type:'string',
        },
      },
      required: ['brightness', 'colorTemperature'],
    },
  };

  const ai = new GoogleGenAI({apiKey: GEMINI_API_KEY});
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: 'Dim the lights so the room feels cozy and warm.',
    config: {
      toolConfig: {
        functionCallingConfig: {
          // Override default AUTO mode to force function calling
          mode: FunctionCallingConfigMode.ANY,
          // Restrict the function call to the specified list
          allowedFunctionNames: ['controlLight'],
        }
      },
      tools: [{functionDeclarations: [controlLightDeclaration]}]
    }
  });

  console.log(response.functionCalls);
  const content = response.candidates?.[0]?.content?.parts;
  // if (!content || content.length === 0) {
  //   throw new Error('Expected content from the model');
  // }
  // console.log("content")
  // console.log(content[0]?.functionCall);
//   step 2: Simulate the function call and provide the response back to the model
//   const question = 'Dim the lights so the room feels cozy and warm.';
//   const modelContent = response.candidates?.[0]?.content;
//   const call = response.functionCalls?.[0];
//   if (!modelContent || !call?.name || !call.id) {
//   throw new Error('Expected a function call with a name and an id');
//   }
//   const contents = [
//   { role: 'user', parts: [{ text: question }] },
//   modelContent,
//   { role: 'user', parts: [{ functionResponse: {
//     name: call.name,
//     id: call.id,
//     response: { output: 'Lights set to brightness 30, warm' },
//   } }] },
// ];
//     const finalResponse = await ai.models.generateContent({
//       model: GEMINI_MODEL,
//       contents,
//       config:{
//         tools: [{functionDeclarations: [controlLightDeclaration]}],
//       }
//     });
//     console.log("finalResponse")
//     console.log(finalResponse.functionCalls);
//     console.log(finalResponse.candidates?.[0]?.content);
}



main();