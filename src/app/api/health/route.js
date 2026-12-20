import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "satark-ai-scam-shield",
    timestamp: new Date().toISOString(),
  });
}
