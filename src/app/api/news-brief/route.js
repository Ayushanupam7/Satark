import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { CATEGORY_GUIDANCE } from "@/lib/samples";

// In-memory cache so clicking the same news item again opens instantly
const briefCache = new Map();

const BRIEF_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    in_short: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Exactly 3 short, crisp, to-the-point 1-sentence bullet takeaways summarizing this cybercrime news alert.",
    },
    cause: {
      type: Type.STRING,
      description:
        "Short, clear 2-sentence explanation of the root cause and how scammers execute this specific fraud.",
    },
    what_not_to_do: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Exactly 3 short, specific actions citizens MUST NOT do to avoid falling for this scam.",
    },
    what_to_do: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Exactly 3 short, practical prevention & protection steps citizens SHOULD do (including 1930 / official verification).",
    },
    simulated_scam_message: {
      type: Type.STRING,
      description:
        "A realistic Indian SMS/WhatsApp/call-transcript scam example matching this exact news story so the user can test it in Satark's scam analyzer.",
    },
  },
  required: [
    "in_short",
    "cause",
    "what_not_to_do",
    "what_to_do",
    "simulated_scam_message",
  ],
};

function buildFallbackBrief(item) {
  const guide =
    CATEGORY_GUIDANCE[item.category] || CATEGORY_GUIDANCE["Phishing Links"];
  return {
    in_short:
      Array.isArray(item.keyPoints) && item.keyPoints.length > 0
        ? item.keyPoints
        : [
            `${item.source || "Cyber Advisory"} reported: ${item.title}.`,
            item.summary || `Active ${item.category} alert affecting Indian citizens.`,
            guide.whatToDo[0],
          ],
    cause: item.cause || guide.cause,
    what_not_to_do:
      Array.isArray(item.whatNotToDo) && item.whatNotToDo.length > 0
        ? item.whatNotToDo
        : guide.whatNotToDo,
    what_to_do:
      Array.isArray(item.whatToDo) && item.whatToDo.length > 0
        ? item.whatToDo
        : guide.whatToDo,
    simulated_scam_message: item.sampleText || "",
    mode: "instant",
  };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const item = body?.item || {};
  if (!item.title) {
    return NextResponse.json({ error: "Missing news item title" }, { status: 400 });
  }

  const cacheKey = item.id || item.title;
  if (briefCache.has(cacheKey)) {
    return NextResponse.json(briefCache.get(cacheKey));
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const fallback = buildFallbackBrief(item);
    return NextResponse.json(fallback);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const relatedContext = Array.isArray(item.relatedLines) && item.relatedLines.length > 0
      ? `\nRelated News Coverage:\n- ${item.relatedLines.join("\n- ")}`
      : "";

    const prompt = `You are Satark's Indian Cybercrime News Briefing Analyst.
Summarize this real Indian cyber-fraud news alert so any citizen understands it in 15 seconds—strictly short, factual, and to the point (do NOT invent unverified statistics beyond the headline/context).

Headline: ${item.title}
Publisher: ${item.source || "India Cyber News"}
Published Date: ${item.date || "Recent"}
Scam Category: ${item.category || "Cyber Fraud"}
Context Summary: ${item.summary || ""}${relatedContext}`;

    const MODEL_CHAIN = [
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-4-hydrogen",
    ];
    let response = null;
    for (let i = 0; i < MODEL_CHAIN.length; i++) {
      try {
        response = await ai.models.generateContent({
          model: MODEL_CHAIN[i],
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          config: {
            responseMimeType: "application/json",
            responseSchema: BRIEF_SCHEMA,
            temperature: 0.2,
          },
        });
        break;
      } catch (modelErr) {
        if (i === MODEL_CHAIN.length - 1) throw modelErr;
        await new Promise((r) => setTimeout(r, 350));
      }
    }

    const parsed = JSON.parse(response.text);
    const enriched = {
      ...parsed,
      mode: "live-ai",
    };

    briefCache.set(cacheKey, enriched);
    return NextResponse.json(enriched);
  } catch {
    const fallback = buildFallbackBrief(item);
    return NextResponse.json(fallback);
  }
}
