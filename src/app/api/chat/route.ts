import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildSystemPrompt } from '@/lib/prompt-builder';
import type { ChatRequest } from '@/types/chat';

export const runtime = 'nodejs';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return Response.json(
        { error: 'API key not configured. Please set GEMINI_API_KEY in your .env.local file.' },
        { status: 500 }
      );
    }

    const body: ChatRequest = await request.json();
    const { message, history } = body;

    if (!message?.trim()) {
      return Response.json({ error: 'Message is required.' }, { status: 400 });
    }

    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
    let lastError: any = null;
    let reply = '';

    for (const modelName of modelsToTry) {
      try {
        console.log(`[/api/chat] Attempting with model: ${modelName}`);
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: buildSystemPrompt(),
          generationConfig: {
            temperature: 0.3,
            topP: 0.85,
            maxOutputTokens: 1024,
          },
        });

        const geminiHistory = (history || []).map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content || '' }],
        }));

        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessage(message);
        reply = result.response.text();
        
        if (reply) {
          console.log(`[/api/chat] Success with model: ${modelName}`);
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[/api/chat] Model ${modelName} failed:`, err.message || err);
        if (err.status === 404 || err.message?.includes('not found')) {
          continue; // Try next model
        }
        throw err; // Re-throw if it's a different kind of error (e.g. 401, 429)
      }
    }

    if (!reply && lastError) throw lastError;

    return Response.json({ reply });
  } catch (err: any) {
    console.error('[/api/chat] CRITICAL ERROR:', err);
    const message = err?.message || 'An unexpected error occurred.';
    const status = err?.status === 429 || message.includes('429') || message.includes('TooManyRequests') ? 429 : 500;
    return Response.json({ error: message }, { status });
  }
}
