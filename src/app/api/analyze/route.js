import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { runMockAnalysis } from "@/lib/mockAnalyzer";

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    risk_level: {
      type: Type.STRING,
      description: 'Must be exactly one of: "SAFE", "SUSPICIOUS", or "HIGH RISK SCAM"',
    },
    risk_score: {
      type: Type.INTEGER,
      description: "Integer from 0 (completely safe) to 100 (confirmed high-risk scam)",
    },
    scam_type: {
      type: Type.STRING,
      description:
        'Short category label, e.g. "KYC Phishing", "Digital Arrest", "UPI Collect Fraud", "Job/Task Scam", or "Safe Message"',
    },
    plain_reason: {
      type: Type.STRING,
      description:
        "Clear 2-3 sentence explanation written natively in the user's requested language.",
    },
    red_flags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Specific suspicious indicators found in the text, image, or audio.",
    },
    next_steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Immediate, practical protective actions for an Indian user.",
    },
    helpline: {
      type: Type.STRING,
      description: 'Always set to "1930 (National Cyber Crime Helpline) / cybercrime.gov.in"',
    },
    complaint_draft: {
      type: Type.STRING,
      description:
        "A ready-to-submit Indian cybercrime complaint draft (NCRP / 1930) pre-filled with detected scam type, summary, current timestamp, and red flags.",
    },
  },
  required: [
    "risk_level",
    "risk_score",
    "scam_type",
    "plain_reason",
    "red_flags",
    "next_steps",
    "helpline",
    "complaint_draft",
  ],
};

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const {
    text = "",
    language = "English",
    inputType = "text",
    fileData = null, // base64 string (without data:... prefix)
    mimeType = null,
    fileName = "",
    privacyMode = false,
  } = payload || {};

  if (!text?.trim() && !fileData) {
    return NextResponse.json(
      { error: "Please provide a message/link, screenshot, or voice note to analyze." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    const fallback = runMockAnalysis({ text, language, inputType, fileName });
    return NextResponse.json({
      ...fallback,
      analysis_mode: "demo",
      fallback_reason: "GEMINI_API_KEY not found in server environment (restart dev server after editing .env).",
      model: "Demo Fallback (No GEMINI_API_KEY set)",
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const nowIST = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const systemPrompt = `You are Satark, an expert Indian anti-scam and cyber-fraud AI analyst.
Analyze the user's submitted content (SMS/WhatsApp text, link, screenshot, or voice note audio) for Indian digital fraud patterns such as:
- KYC / Bank Account Block Phishing (SBI, HDFC, ICICI, PAN, electricity bill)
- Digital Arrest / Fake Police / CBI / TRAI / Customs / FedEx Parcel extortion
- UPI Collect / QR Code / Fake Lottery / Refund scams
- Task/Job scams, Investment/Telegram scams, Screen-sharing (AnyDesk/TeamViewer) traps

Important instructions:
1. Write "plain_reason" (2-3 clear sentences) in ${language}.
2. Keep "risk_level" strictly as "SAFE", "SUSPICIOUS", or "HIGH RISK SCAM".
3. Set "helpline" to "1930 (National Cyber Crime Helpline) / cybercrime.gov.in".
4. Pre-fill "complaint_draft" with the detected scam_type, summary, timestamp (${nowIST} IST), and red_flags, leaving clear placeholders like [YOUR FULL NAME] for personal details.
5. Note if Privacy Mode redacted sensitive tokens with [REDACTED]: treat [REDACTED] as masked PII, not as a flaw.`;

    const parts = [
      {
        text: `${systemPrompt}\n\nSubmission Type: ${inputType}\nPrivacy Mode Redacted: ${privacyMode ? "Yes" : "No"}\nUser Text / Context:\n${text || "(No additional text provided; inspect attached media.)"}`,
      },
    ];

    if (fileData && mimeType) {
      parts.push({
        inlineData: {
          data: fileData,
          mimeType,
        },
      });
    }

    const MODEL_FALLBACK_CHAIN = [
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-4-hydrogen",
    ];

    let response = null;
    let usedModel = MODEL_FALLBACK_CHAIN[0];
    let lastError = null;

    for (let i = 0; i < MODEL_FALLBACK_CHAIN.length; i++) {
      const candidateModel = MODEL_FALLBACK_CHAIN[i];
      try {
        response = await ai.models.generateContent({
          model: candidateModel,
          contents: [{ role: "user", parts }],
          config: {
            responseMimeType: "application/json",
            responseSchema: RESPONSE_SCHEMA,
            temperature: 0.2,
          },
        });
        usedModel = candidateModel;
        break;
      } catch (modelErr) {
        lastError = modelErr;
        const statusCode = Number(modelErr?.status || modelErr?.code || 0);
        const isTransient =
          statusCode === 503 ||
          statusCode === 429 ||
          statusCode === 500 ||
          statusCode === 404 ||
          /UNAVAILABLE|high demand|RESOURCE_EXHAUSTED|overloaded/i.test(
            modelErr?.message || ""
          );

        if (!isTransient || i === MODEL_FALLBACK_CHAIN.length - 1) {
          throw modelErr;
        }
        // Brief pause before trying the backup model
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    if (!response) {
      throw lastError || new Error("No Gemini response received.");
    }

    const rawText = response.text;
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      ...parsed,
      analysis_mode: "gemini",
      model: usedModel,
    });
  } catch (err) {
    const statusCode = Number(err?.status || err?.code || 0);
    const friendlyReason =
      statusCode === 503
        ? "AI servers temporarily busy (503) — showing instant local analysis"
        : statusCode === 429
          ? "Rate limit reached (429) — showing instant local analysis"
          : "Live AI temporarily unavailable — showing instant local analysis";

    console.warn("Gemini API fallback triggered:", statusCode || err?.message);
    const fallback = runMockAnalysis({ text, language, inputType, fileName });
    return NextResponse.json({
      ...fallback,
      analysis_mode: "demo",
      fallback_reason: friendlyReason,
      model: "Demo Fallback",
    });
  }
}
