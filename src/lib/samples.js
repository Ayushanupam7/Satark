export const LANGUAGES = [
  { id: "English", label: "English", shortLabel: "English", speechCode: "en-IN" },
  { id: "Hindi", label: "हिन्दी (Hindi)", shortLabel: "हिन्दी", speechCode: "hi-IN" },
  { id: "Marathi", label: "मराठी (Marathi)", shortLabel: "मराठी", speechCode: "mr-IN" },
  { id: "Tamil", label: "தமிழ் (Tamil)", shortLabel: "தமிழ்", speechCode: "ta-IN" },
  { id: "Telugu", label: "తెలుగు (Telugu)", shortLabel: "తెలుగు", speechCode: "te-IN" },
  { id: "Bengali", label: "বাংলা (Bengali)", shortLabel: "বাংলা", speechCode: "bn-IN" },
];

export const ALERT_CATEGORIES = [
  "All",
  "Digital Arrest",
  "Phishing Links",
  "Fake APKs",
  "Mule/UPI",
];

export const CATEGORY_GUIDANCE = {
  "Digital Arrest": {
    cause:
      "Scammers spoof police/CBI numbers and use fake arrest warrants on video calls to isolate victims in panic, forcing urgent RTGS/UPI transfers into 'verification' mule accounts.",
    whatNotToDo: [
      "Never stay on video/audio calls claiming you are under 'Digital Arrest' — no such law exists in India.",
      "Do NOT share Aadhaar, bank balances, or break FDs for any 'RBI/Court verification deposit'.",
      "Never obey instructions to isolate yourself or hide the call from family members.",
    ],
    whatToDo: [
      "Disconnect the call immediately and verify independently at your nearest local police station.",
      "Block the number and report it on Chakshu (sancharsaathi.gov.in).",
      "If any money moved, dial 1930 within the Golden Hour to freeze the recipient account.",
    ],
  },
  "Phishing Links": {
    cause:
      "Attackers send festive gift vouchers, KYC suspension, or subscription expiry lures pointing to lookalike domains (.xyz / .in) designed to harvest banking OTPs, PINs, and card CVVs.",
    whatNotToDo: [
      "Do NOT tap unknown SMS, WhatsApp, or email links promising free gifts or threatening sudden account blocks.",
      "Never enter your OTP, netbanking password, card number, or CVV on pages opened from chat links.",
      "Do NOT forward unverified festive/voucher links in family WhatsApp groups.",
    ],
    whatToDo: [
      "Always open your bank, UPI, or OTT app directly from your phone — never through a message link.",
      "Inspect the exact domain name carefully before typing any login detail.",
      "If card/OTP details were entered, block your card in your bank app immediately and call 1930.",
    ],
  },
  "Fake APKs": {
    cause:
      "Fraudsters send disguised Android '.apk' files (fake electricity bills, e-challans, PM schemes, or bank KYC apps) that silently gain SMS-reading & screen-access permissions to steal OTPs.",
    whatNotToDo: [
      "Never download or install any '.apk' file received over WhatsApp, Telegram, or SMS.",
      "Do NOT grant SMS, Accessibility, or Screen-Sharing permissions to unknown utility apps.",
      "Never make small ₹5–₹12 'KYC update' payments inside unverified apps.",
    ],
    whatToDo: [
      "Install banking and government apps strictly from Google Play Store or Apple App Store.",
      "Keep Google Play Protect turned ON and disable 'Install unknown apps' for WhatsApp/browsers.",
      "If an APK was installed, switch ON Airplane Mode immediately, uninstall it, and call your bank & 1930.",
    ],
  },
  "Mule/UPI": {
    cause:
      "Syndicates rent citizens' bank accounts/SIMs for 'daily commission' to launder stolen funds, or trick users into approving UPI Collect requests by claiming a UPI PIN is needed to receive money.",
    whatNotToDo: [
      "Never rent, lend, or share your bank account, ATM card, SIM card, or UPI ID for commission.",
      "Do NOT enter your UPI PIN to 'receive' a prize, refund, or buyer payment — PIN always debits money.",
      "Never dial unknown `*21*` or `*401*` call/SMS forwarding codes sent by strangers.",
    ],
    whatToDo: [
      "Decline unexpected UPI Collect requests in GPay, PhonePe, or Paytm immediately.",
      "Check active bank alerts and report suspicious job/commission recruiters to cybercrime.gov.in.",
      "Dial 1930 immediately if unauthorized transactions appear in your account.",
    ],
  },
};

export const SCAM_ALERTS_DEC_2026 = [
  {
    id: "new-year-links",
    title: "Fake New Year Greeting Links",
    category: "Phishing Links",
    severity: "high",
    severityLabel: "High Alert",
    date: "18 Dec 2026",
    publishedAt: "2026-12-18T11:20:00+05:30",
    updatedAt: "2026-12-19T09:15:00+05:30",
    updatedText: "Updated at 9:15 AM IST",
    source: "Maharashtra Cyber",
    image: "/alerts/new-year-links.png",
    imageAlt: "Smartphone beside blurred golden New Year lights representing festive phishing links",
    summary:
      "Maharashtra Cyber warns against unknown 'free gift' New Year links that steal bank details or install malware.",
    keyPoints: [
      "WhatsApp forwards promise personalized New Year greetings or ₹5,000 brand gift vouchers.",
      "Clicking opens spoofed pages that capture banking OTPs or trigger silent '.apk' downloads.",
      "Maharashtra Cyber advises citizens to delete such forwards without opening or resharing.",
    ],
    cause: CATEGORY_GUIDANCE["Phishing Links"].cause,
    whatNotToDo: CATEGORY_GUIDANCE["Phishing Links"].whatNotToDo,
    whatToDo: CATEGORY_GUIDANCE["Phishing Links"].whatToDo,
    sampleTab: "text",
    sampleText:
      "Happy New Year 2027 in Advance! Tata & Reliance Digital sabhi customers ko de raha hai Free ₹5,000 New Year Gift Voucher! Apna naam likhkar gift claim karne ke liye abhi click karein: http://happy-newyear2027-giftclaim.in/open?id=9820451923 aur apna bank OTP 739201 verify karein.",
  },
  {
    id: "pune-digital-arrest",
    title: "₹75.54 Lakh Digital Arrest Scam",
    category: "Digital Arrest",
    severity: "critical",
    severityLabel: "Critical",
    date: "16 Dec 2026",
    publishedAt: "2026-12-16T15:40:00+05:30",
    updatedAt: "2026-12-18T18:30:00+05:30",
    updatedText: "Updated 18 Dec, 6:30 PM IST",
    source: "Pune Cyber Police",
    image: "/alerts/digital-arrest.png",
    imageAlt: "Smartphone in dim room with red and blue light glow representing fake police extortion calls",
    summary:
      "Fake CBI/Delhi Police callers coerced a Pune senior citizen into transferring ₹75.54 lakh as a 'security deposit'.",
    keyPoints: [
      "Fraudsters posed as CBI & Delhi Police officers claiming victim's Aadhaar was linked to money laundering.",
      "Victim was kept on continuous video surveillance ('Digital Arrest') and told not to contact family.",
      "₹75.54 lakh was siphoned via RTGS under the pretext of a refundable 'RBI Court escrow check'.",
    ],
    cause: CATEGORY_GUIDANCE["Digital Arrest"].cause,
    whatNotToDo: CATEGORY_GUIDANCE["Digital Arrest"].whatNotToDo,
    whatToDo: CATEGORY_GUIDANCE["Digital Arrest"].whatToDo,
    sampleTab: "text",
    sampleText:
      "[Call Transcript]: Main CBI Headquarters Delhi se Investigating Officer Vikram Rathore bol raha hoon. Aapke Aadhaar 4821 9034 1120 se judey bank account ka istemal money laundering case mein hua hai. Supreme Court warrant ke tahat aap abhi Digital Arrest mein hain. Video call disconnect mat karna. Verification ke liye apni FD tod kar ₹75,54,000 RBI Verification Account / UPI ID rbi.court.escrow@okicici par turant transfer karein, jaanch ke baad 2 ghante mein refund ho jayega.",
  },
  {
    id: "ott-renewal-phishing",
    title: "OTT Renewal Phishing Emails",
    category: "Phishing Links",
    severity: "high",
    severityLabel: "High Alert",
    date: "18 Dec 2026",
    publishedAt: "2026-12-18T09:05:00+05:30",
    updatedAt: "2026-12-18T21:10:00+05:30",
    updatedText: "Updated 18 Dec, 9:10 PM IST",
    source: "Kerala Police",
    image: "/alerts/ott-phishing.png",
    imageAlt: "Dark payment card beside laptop keyboard symbolizing subscription renewal phishing",
    summary:
      "Kerala Police alerts subscribers about spoofed expiry emails stealing card numbers and CVV codes.",
    keyPoints: [
      "Fake Netflix/Prime billing failure emails claim membership will be deleted within 2 hours.",
      "Embedded 'Update Payment' button leads to a cloned checkout page stealing credit/debit card & CVV.",
      "Scammers immediately initiate high-value international or gift-card transactions.",
    ],
    cause: CATEGORY_GUIDANCE["Phishing Links"].cause,
    whatNotToDo: CATEGORY_GUIDANCE["Phishing Links"].whatNotToDo,
    whatToDo: CATEGORY_GUIDANCE["Phishing Links"].whatToDo,
    sampleTab: "text",
    sampleText:
      "ALERT: Your Netflix / Prime Annual Membership has been SUSPENDED due to auto-debit failure of ₹149. To avoid permanent account deletion within 2 hours, re-enter your Credit/Debit Card number and CVV at: https://netflix-india-billing-renew24.xyz/payment-update | Support: +91 98114 22098",
  },
  {
    id: "mule-account-racket",
    title: "₹2.74 Crore Mule Account Racket",
    category: "Mule/UPI",
    severity: "critical",
    severityLabel: "Critical",
    date: "18 Dec 2026",
    publishedAt: "2026-12-18T14:15:00+05:30",
    updatedAt: "2026-12-19T10:05:00+05:30",
    updatedText: "Updated at 10:05 AM IST",
    source: "State Cyber Cell",
    image: "/alerts/mule-account.png",
    imageAlt: "Multiple SIM chips and blank debit cards arranged on dark slate surface",
    summary:
      "Cyber police uncovered accounts rented out for commission to launder multi-state fraud money.",
    keyPoints: [
      "Telegram/WhatsApp ads offer 3%–5% daily commission for 'renting' savings or current bank accounts.",
      "Syndicates take netbanking logins and activate SIM SMS-forwarding to route ₹2.74 crore of scam proceeds.",
      "Account holders face criminal prosecution and nationwide NCRP bank account freezes.",
    ],
    cause: CATEGORY_GUIDANCE["Mule/UPI"].cause,
    whatNotToDo: CATEGORY_GUIDANCE["Mule/UPI"].whatNotToDo,
    whatToDo: CATEGORY_GUIDANCE["Mule/UPI"].whatToDo,
    sampleTab: "text",
    sampleText:
      "Work From Home Daily Income Offer! Sirf apna savings/current bank account aur UPI ID game settlement ke liye rent par dein aur har roz ₹8,000 se ₹15,000 seedha 4% commission kamayein! Zero investment. Abhi apna account number 309182746510, netbanking login aur SIM forwarding code activate karke Telegram manager @fast_payout_india (+91 97650 88312) ko bhejein.",
  },
  {
    id: "fake-govt-bill-apk",
    title: "Fake Government/Bill APK Files",
    category: "Fake APKs",
    severity: "critical",
    severityLabel: "Critical",
    date: "10 Dec 2026",
    publishedAt: "2026-12-10T10:30:00+05:30",
    updatedAt: "2026-12-17T16:20:00+05:30",
    updatedText: "Updated 17 Dec, 4:20 PM IST",
    source: "MHA / I4C Advisory",
    image: "/alerts/fake-apk.png",
    imageAlt: "Smartphone held near apartment window overlooking city utility towers at dusk",
    summary:
      "Over 26,268 complaints (~₹133 crore lost in 2026) linked to malicious APKs disguised as utility or govt apps.",
    keyPoints: [
      "Messages threaten tonight's electricity disconnection, pending traffic e-challan, or PM scheme update.",
      "Victims are told to install an attached WhatsApp '.apk' and pay a tiny ₹10–₹12 verification fee.",
      "The APK silently forwards banking OTPs to attackers, draining accounts within minutes.",
    ],
    cause: CATEGORY_GUIDANCE["Fake APKs"].cause,
    whatNotToDo: CATEGORY_GUIDANCE["Fake APKs"].whatNotToDo,
    whatToDo: CATEGORY_GUIDANCE["Fake APKs"].whatToDo,
    sampleTab: "text",
    sampleText:
      "DEAR CONSUMER: Your electricity connection will be DISCONNECTED tonight at 9:30 PM because last month's bill update failed in system. Download official MSEDCL_Bill_Update_v4.apk attached on WhatsApp and pay ₹12 KYC verification fee via UPI electricity.desk@ybl or call Officer Sharma +91 88901 44210 immediately.",
  },
];

export const QUICK_MODAL_SAMPLES = [
  SCAM_ALERTS_DEC_2026[1], // Digital Arrest
  SCAM_ALERTS_DEC_2026[4], // Fake Govt/Bill APK
  SCAM_ALERTS_DEC_2026[0], // New Year Link
];

export const ANALYSIS_STEPS = [
  "Checking links",
  "Reading context",
  "Matching scam patterns",
  "Drafting complaint",
];

export const TECH_STACK = [
  {
    capability: "Multimodal Scam Analysis",
    tech: "Gemini API",
    detail: "Multimodal AI inspects screenshots, voice notes, and regional chats together.",
  },
  {
    capability: "Voice Conversation",
    tech: "Gemini Live API",
    detail: "Spoken fraud warnings and plain-language guidance in Indian languages.",
  },
  {
    capability: "Agentic Actions",
    tech: "Function Calling / ADK",
    detail: "Structured risk scoring, red-flag extraction, and auto-filled 1930 complaint drafts.",
  },
  {
    capability: "On-Device Privacy Mode",
    tech: "Gemma",
    detail: "Local PII redaction masks phone numbers, OTPs, UPI IDs & accounts before cloud calls.",
  },
  {
    capability: "Link Safety Check",
    tech: "Safe Browsing API",
    detail: "Flags lookalike banking/OTT domains, suspicious TLDs, and malicious .apk payloads.",
  },
  {
    capability: "App & Backend",
    tech: "Firebase & Cloud Run",
    detail: "Low-latency serverless API and scalable containerized deployment.",
  },
];
