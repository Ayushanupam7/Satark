/**
 * Indian Bank & UPI Fraud Freeze Helplines (official customer care / unauthorized txn desks)
 * and 1-click WhatsApp Family Warning share formatter.
 */

export const BANK_UPI_HELPLINES = [
  {
    id: "sbi",
    name: "SBI",
    fullName: "State Bank of India (YONO / SBI)",
    tollFree: "1800 1234",
    fraudLine: "1800 11 1109",
    actionTip:
      "SMS 'BLOCK <last 4 digits>' to 567676 or freeze card inside YONO → Cards → Manage Card.",
    portalUrl: "https://sbi.co.in",
  },
  {
    id: "hdfc",
    name: "HDFC Bank",
    fullName: "HDFC Bank",
    tollFree: "1800 1600",
    fraudLine: "1800 2600",
    actionTip:
      "Open HDFC NetBanking / MobileApp → Cards → Hotlist immediately, or report unauthorized UPI txn.",
    portalUrl: "https://www.hdfcbank.com",
  },
  {
    id: "icici",
    name: "ICICI Bank",
    fullName: "ICICI Bank (iMobile)",
    tollFree: "1800 1080",
    fraudLine: "1800 1080",
    actionTip:
      "Open iMobile → Manage Card → Temporary Block, and keep the 12-digit transaction reference ID ready.",
    portalUrl: "https://www.icicibank.com",
  },
  {
    id: "axis",
    name: "Axis Bank",
    fullName: "Axis Bank",
    tollFree: "1860 419 5555",
    fraudLine: "1800 103 5577",
    actionTip:
      "In Axis Mobile App → Services → Block Card / Report Unauthorized Transaction immediately.",
    portalUrl: "https://www.axisbank.com",
  },
  {
    id: "pnb",
    name: "PNB",
    fullName: "Punjab National Bank",
    tollFree: "1800 1800",
    fraudLine: "1800 2021",
    actionTip:
      "Dial toll-free immediately to freeze internet banking / UPI and note down the complaint token.",
    portalUrl: "https://www.pnbindia.in",
  },
  {
    id: "bob",
    name: "Bank of Baroda",
    fullName: "Bank of Baroda (bob World)",
    tollFree: "1800 5700",
    fraudLine: "1800 5700",
    actionTip:
      "Use bob World app → Cards → Lock Card or call toll-free to freeze account debit access.",
    portalUrl: "https://www.bankofbaroda.in",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    fullName: "PhonePe UPI",
    tollFree: "080 6872 7374",
    fraudLine: "022 6872 7374",
    actionTip:
      "Open PhonePe → History → tap the transaction → Contact PhonePe Support → Report Fraud.",
    portalUrl: "https://support.phonepe.com",
  },
  {
    id: "gpay",
    name: "Google Pay",
    fullName: "Google Pay (GPay)",
    tollFree: "1800 419 0157",
    fraudLine: "1800 419 0157",
    actionTip:
      "Open GPay → Transaction History → tap txn → Having issues → Report fraud & copy the UPI Transaction ID.",
    portalUrl: "https://support.google.com/pay/india",
  },
  {
    id: "paytm",
    name: "Paytm",
    fullName: "Paytm UPI",
    tollFree: "0120 4456 456",
    fraudLine: "0120 4456 456",
    actionTip:
      "Open Paytm → Balance & History → tap txn → Need Help → Report Unauthorized Payment / Fraud.",
    portalUrl: "https://paytm.com/care",
  },
  {
    id: "other",
    name: "Other Bank / UPI",
    fullName: "Any Indian Bank / UPI App",
    tollFree: "1930",
    fraudLine: "1930",
    actionTip:
      "Call 1930 immediately AND dial the fraud number printed on the back of your bank debit/credit card.",
    portalUrl: "https://cybercrime.gov.in",
  },
];

export const TIME_ELAPSED_OPTIONS = [
  {
    id: "under-15",
    label: "Under 15 mins",
    urgency: "CRITICAL GOLDEN HOUR",
    note: "Highest chance of freezing the money before scammers withdraw it. Call 1930 right now!",
    isGoldenHour: true,
  },
  {
    id: "under-60",
    label: "15–60 mins",
    urgency: "GOLDEN HOUR ACTIVE",
    note: "Still inside the Golden Hour window! Banks & NPCI can trace and hold funds across accounts.",
    isGoldenHour: true,
  },
  {
    id: "under-24h",
    label: "1–24 hours",
    urgency: "ACT IMMEDIATELY",
    note: "File on 1930 & cybercrime.gov.in immediately with your 12-digit UTR / transaction reference.",
    isGoldenHour: true,
  },
  {
    id: "over-24h",
    label: "Over 24 hours",
    urgency: "FILE OFFICIAL REPORT",
    note: "Preserve all chats, call logs, and bank statements and file an NCRP complaint on cybercrime.gov.in.",
    isGoldenHour: false,
  },
];

/**
 * Generates a clean, ready-to-forward WhatsApp family safety warning URL.
 */
export function buildWhatsAppAlertUrl({
  title = "",
  riskLevel = "HIGH RISK SCAM",
  riskScore = null,
  summary = "",
  language = "English",
  tip = "",
}) {
  const scorePart = riskScore !== null && riskScore !== undefined ? ` (${riskScore}/100)` : "";

  let header = `⚠️ *Satark Scam Alert — ${riskLevel}${scorePart}*`;
  let helpLine = `🛡️ If anyone loses money or shares OTP, dial *1930* immediately or visit https://cybercrime.gov.in`;
  let footer = `_Shared via Satark — AI Scam Shield for India_`;

  if (language === "Hindi") {
    header = `⚠️ *सतर्क धोखाधड़ी अलर्ट — ${riskLevel}${scorePart}*`;
    helpLine = `🛡️ अगर पैसे कट गए या OTP शेयर हुआ हो, तो तुरंत *1930* पर कॉल करें या https://cybercrime.gov.in पर रिपोर्ट करें।`;
    footer = `_Satark (AI Scam Shield for India) द्वारा साझा_`;
  } else if (language === "Marathi") {
    header = `⚠️ *सतर्क फसवणूक अलर्ट — ${riskLevel}${scorePart}*`;
    helpLine = `🛡️ पैसे कट झाले असल्यास किंवा OTP गेला असल्यास लगेच *1930* वर कॉल करा किंवा https://cybercrime.gov.in वर तक्रार नोंदवा.`;
    footer = `_Satark (AI Scam Shield for India) द्वारे शेअर केले_`;
  }

  const lines = [
    header,
    title ? `*${title}*` : null,
    summary ? `\n${summary}` : null,
    tip ? `\n✅ *Safety Tip:* ${tip}` : null,
    `\n${helpLine}`,
    footer,
  ].filter(Boolean);

  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}
