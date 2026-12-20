# Satark — AI Scam Shield for India

> **A multilingual AI agent that spots digital fraud before the money moves.**  
> Built for **Gemini 4 Sprints — Pune Edition (AI for India)**.

- **Live Project Link:** _[Add your deployed Cloud Run / Firebase URL here]_
- **Demo Video:** _[Add your public YouTube / Drive demo video URL here]_
- **Kaggle Writeup:** _[Add your submitted Kaggle Writeup link here]_

---

## Why Satark?

India reported **₹22,495 crore lost to cyber fraud in 2025** (MHA/NCRP). Most scams never look like classic spam emails—they hide inside **WhatsApp screenshots, regional voice notes, fake Digital Arrest calls, malicious `.apk` files, and UPI collect links**.

Satark turns complex fraud detection into a calm, 4-step workflow any Indian citizen can use in seconds:
1. **Share** — Paste text/links, upload a screenshot (drag-and-drop or `Ctrl+V`), or upload/record a voice note.
2. **Analyse** — Multimodal AI inspects text, visual cues, and audio transcripts in parallel with local PII redaction.
3. **Verdict** — Clear risk badge (`SAFE` / `SUSPICIOUS` / `HIGH RISK SCAM`), 0–100 score, plain-language reasoning in **6 Indian languages** (English, Hindi, Marathi, Tamil, Telugu, Bengali), and **Listen to Verdict** voice output.
4. **Act** — Immediate next steps, **Golden Hour 1930 Emergency Rescue** with 10 Indian bank/UPI fraud helplines, **Warn Family on WhatsApp**, and a personalized, ready-to-file **cybercrime.gov.in complaint draft**.

## Key Features

- **Multimodal Scam Analyzer** — Text/link paste, screenshot upload/paste, audio upload & live microphone recording.
- **Privacy Mode (On-Device Redaction)** — Masks phone numbers, OTPs, UPI IDs, and bank account numbers locally with `[REDACTED]` before cloud analysis.
- **Live Scam Alerts in India** — Real-time RSS feed (`GET /api/alerts`) with curated offline fallback, original publication timestamps, and AI-powered **In Short / Cause / Do & Don't** briefings (`POST /api/news-brief`).
- **Golden Hour Emergency Rescue** — Instant dialer for **1930**, bank-specific fraud freeze numbers (SBI, HDFC, ICICI, Axis, PNB, Kotak, PhonePe, Google Pay, Paytm, BHIM), evidence checklist, and auto-filled complaint draft.
- **Resilient AI Backend** — Uses `@google/genai` with automatic multi-model fallback (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-hydrogen`) and graceful offline demo fallback.
- **Mobile-Responsive & Accessible** — Dark/Light mode with smooth circular wipe transitions, mobile bottom-sheet modals, and compact footer.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router, React 19 JS), Tailwind CSS v4, Framer Motion, Lucide React |
| Multimodal AI | Google Gemini API (`@google/genai`) with structured JSON output |
| On-Device Privacy | Local regex PII redaction (Privacy Mode / Gemma-inspired local preprocessing) |
| Voice Output | Browser Web Speech API (`speechSynthesis`) for 6 Indian languages |
| Hosting | Google Cloud Run (Docker standalone container) + optional Firebase |

## Local Setup

```bash
git clone https://github.com/<your-username>/satark-ai-scam-shield.git
cd satark-ai-scam-shield
npm install
cp .env.example .env
# Add your GEMINI_API_KEY in .env (optional — offline demo fallback works without it)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Google Cloud Run (1 Command)

```bash
# Set your GCP project and deploy from source in Mumbai (asia-south1)
gcloud config set project YOUR_PROJECT_ID
gcloud run deploy satark \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Health check endpoint: `GET /api/health`

## Disclaimer

Satark is an AI-assisted fraud awareness and complaint-drafting tool built for the Gemini 4 Sprints hackathon. For active financial fraud in India, always call the **National Cyber Crime Helpline at `1930`** or report directly at **[cybercrime.gov.in](https://cybercrime.gov.in)**.
