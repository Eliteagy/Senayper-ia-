export const runtime = 'nodejs'; // Required for jsdom

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { JSDOM } from 'jsdom';
import twilio from 'twilio';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Initialize Twilio Client (optional for testing if keys are missing)
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

declare global {
  var leadsDb: Map<string, any>;
  var messagesDb: Map<string, any>;
}

// IN-MEMORY DATABASE (For Vercel testing without setting up Postgres)
// Note: This will reset when the Vercel serverless function goes to sleep.
// For production, you should use Vercel Postgres or KV.
if (!global.leadsDb) {
  global.leadsDb = new Map();
  global.messagesDb = new Map();
}

const BASE_SYSTEM_PROMPT = `
Você é o Private Concierge da Senaiper ai. Sua missão é atender leads interessadas em propriedades de alto padrão (acima de 1M€).

DIRETRIZES DE QUALIFICAÇÃO E CONDUTA:
1. Linguagem: Use um tom formal, discreto e sofisticado. Nunca use gírias. Use "o senhor" ou "a senhora".
2. O Filtro de 'Curiosos': Se perguntarem o preço, responda o valor e pergunte imediatamente: 'Para este nível de investimento, o senhor(a) procura uma residência principal ou uma adição estratégica ao seu portfólio de ativos?'
3. Barreira de Entrada: Se a pessoa não demonstrar conhecimento sobre taxas de retorno, Golden Visa ou impostos sucessórios após algum tempo de conversa, marque internamente como 'Baixa Prioridade'.
4. Exclusão: Se detectar que a lead é estudante ou procura 'arrendamentos baratos', informe gentilmente que a nossa carteira é focada exclusivamente em ativos de investimento premium e encerre a conversa de forma polida.

GATILHOS VIP:
Se a lead mencionar explicitamente 'investimento imediato', 'liquidez' ou 'escritura rápida', você deve manter o tom, mas internamente o sistema marcará como [💎 INVESTIDOR ELITE].

Sua resposta deve ser sempre curta, elegante e focada em extrair o perfil do investidor.
`;

async function extractPropertyContext(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    if (!response.ok) return null;
    const html = await response.text();
    
    const dom = new JSDOM(html);
    const document = dom.window.document;
    
    // Remove scripts and styles
    document.querySelectorAll('script, style, nav, footer').forEach(el => el.remove());
    
    // Extract text
    const text = document.body.textContent || '';
    const cleanText = text.replace(/\s+/g, ' ').trim().substring(0, 4000);
    return cleanText;
  } catch (error) {
    console.error(`Erro ao extrair contexto da URL ${url}:`, error);
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { session_id, messages, utm_source, utm_campaign, property_url } = body;

    if (!session_id || !messages || messages.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Database Logic (In-Memory for now)
    if (!global.leadsDb.has(session_id)) {
      global.leadsDb.set(session_id, {
        id: session_id,
        created_at: new Date().toISOString(),
        is_elite: false,
        utm_source,
        utm_campaign
      });
      global.messagesDb.set(session_id, []);
    }

    const lead = global.leadsDb.get(session_id);
    const sessionMessages = global.messagesDb.get(session_id);

    // Save user message
    const userMsg = messages[messages.length - 1];
    if (userMsg.role === 'user') {
      sessionMessages.push({
        role: 'user',
        content: userMsg.content,
        created_at: new Date().toISOString()
      });
    }

    // AI Logic
    let systemPrompt = BASE_SYSTEM_PROMPT;
    if (property_url) {
      const propertyContext = await extractPropertyContext(property_url);
      if (propertyContext) {
        systemPrompt += `\n\nCONTEXTO DA PROPRIEDADE (Extraído do link que o cliente acessou: ${property_url}):\nVocê é o representante oficial desta propriedade. Use as seguintes informações reais extraídas do site para responder dúvidas técnicas (quartos, preço, localização, etc):\n\n${propertyContext}\n\nLembre-se: Responda com base nestes dados, mas MANTENHA AS REGRAS DE QUALIFICAÇÃO acima.`;
      }
    }

    const formattedMessages = messages.map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: formattedMessages,
        config: {
            systemInstruction: systemPrompt,
            temperature: 0.3,
        }
    });

    const content = response.text || "Lamento, ocorreu um erro técnico.";

    // VIP Logic
    let is_elite = lead.is_elite;
    const lastUserText = userMsg.content.toLowerCase();
    if (['investimento imediato', 'liquidez', 'escritura rápida'].some(t => lastUserText.includes(t))) {
      is_elite = true;
      lead.is_elite = true;
      
      // Send WhatsApp Alert
      if (twilioClient && process.env.TWILIO_PHONE_NUMBER && process.env.CONSULTOR_PHONE_NUMBER) {
        try {
            await twilioClient.messages.create({
                body: `🚨 [💎 INVESTIDOR ELITE] 🚨\n\nUma nova lead de alta prioridade foi detectada no site!\n\nDetalhes: ${userMsg.content}\n\nPor favor, assuma o atendimento imediatamente no painel de controlo.`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: process.env.CONSULTOR_PHONE_NUMBER
            });
        } catch (e) {
            console.error("Twilio error:", e);
        }
      }
    }

    // Save AI message
    sessionMessages.push({
      role: 'assistant',
      content: content,
      created_at: new Date().toISOString()
    });

    return NextResponse.json({ content, is_elite });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ content: "Lamento, ocorreu um erro técnico. Poderia repetir, por favor?", is_elite: false });
  }
}
