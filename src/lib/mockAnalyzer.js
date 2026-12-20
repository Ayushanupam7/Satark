/**
 * Graceful Demo / Fallback Analyzer for Satark.
 * Used automatically when GEMINI_API_KEY is not configured or unavailable,
 * ensuring every Dec 2026 advisory and custom test case works seamlessly in live demos.
 */

const LOCALIZED_REASONS = {
  "Digital Arrest": {
    English:
      "This is a classic 'Digital Arrest' extortion scam impersonating CBI/police officers. Indian law enforcement, courts, and RBI never conduct arrests on video calls or ask you to transfer 'security deposits' to verify your innocence.",
    Hindi:
      "यह पुलिस या CBI बनकर डराने वाला 'डिजिटल अरेस्ट' घोटाला है। भारतीय पुलिस, कोर्ट या RBI कभी भी वीडियो कॉल पर गिरफ्तारी नहीं करते और न ही जांच के नाम पर किसी खाते या UPI में पैसे ट्रांसफर करवाते हैं।",
    Marathi:
      "हा पोलीस किंवा CBI अधिकारी असल्याचा बनाव करून केलेला 'डिजिटल अरेस्ट' घोटाळा आहे. भारतीय पोलीस, न्यायालय किंवा RBI कधीही व्हिडिओ कॉलवर अटक करत नाहीत किंवा चौकशीच्या नावाखाली पैसे ट्रान्सफर करण्यास सांगत नाहीत.",
  },
  "Malicious APK Fraud": {
    English:
      "This message pushes a dangerous '.apk' file disguised as an urgent utility bill or government update. Installing unknown APK files from WhatsApp or SMS gives scammers remote access to read your SMS OTPs and drain bank accounts.",
    Hindi:
      "यह संदेश बिजली बिल या सरकारी अपडेट के नाम पर खतरनाक '.apk' फ़ाइल डाउनलोड करवाने की साज़िश है। WhatsApp या SMS से अनजान APK इंस्टॉल करने पर ठग आपके OTP पढ़ सकते हैं और बैंक खाता खाली कर सकते हैं।",
    Marathi:
      "हा संदेश वीज बिल किंवा सरकारी अपडेटच्या नावाखाली धोकादायक '.apk' फाईल इन्स्टॉल करण्यास प्रवृत्त करतो. WhatsApp किंवा SMS वरील अनोळखी APK मुळे फसवणूक करणाऱ्यांना तुमचे OTP आणि बँक खात्याचा ताबा मिळू शकतो.",
  },
  "Mule Account / UPI Racket": {
    English:
      "This 'rent your bank account for commission' offer is an illegal money-mule racket. Letting strangers route funds through your bank account or UPI makes you legally liable for cyber-fraud laundering and freezes all your accounts.",
    Hindi:
      "कमीशन के बदले बैंक खाता या UPI किराए पर देने का यह ऑफर अवैध 'म्यूल अकाउंट' रैकेट है। अपने खाते से अनजान पैसों का लेन-देन करने पर पुलिस कार्रवाई हो सकती है और आपके सभी बैंक खाते फ्रीज़ हो सकते हैं।",
    Marathi:
      "कमिशनसाठी बँक खाते किंवा UPI भाड्याने देण्याची ही ऑफर बेकायदेशीर 'म्यूल अकाउंट' रॅकेट आहे. अनोळखी व्यवहार आपल्या खात्यातून केल्यास तुमच्यावर कायदेशीर कारवाई होऊ शकते आणि बँक खाती गोठवली जातात.",
  },
  "Phishing & Card Theft": {
    English:
      "This is a phishing trap using fake New Year gifts, KYC blocks, or OTT subscription expiry alerts. Scammers spoof trusted brands on lookalike websites to steal your banking OTPs, card numbers, and CVV codes.",
    Hindi:
      "यह फर्जी न्यू ईयर गिफ्ट, KYC ब्लॉक या OTT सब्सक्रिप्शन खत्म होने के नाम पर किया गया फ़िशिंग जाल है। ठग नकली वेबसाइट के ज़रिए आपके कार्ड नंबर, CVV और बैंक OTP चुराना चाहते हैं।",
    Marathi:
      "हा बनावट नवीन वर्ष भेटवस्तू, KYC ब्लॉक किंवा OTT सबस्क्रिप्शन संपल्याच्या नावाखाली केलेला फिशिंग सापळा आहे. नकली वेबसाइटद्वारे तुमचे कार्ड नंबर, CVV आणि बँक OTP चोरण्याचा हा प्रयत्न आहे.",
  },
  "UPI Collect Fraud": {
    English:
      "This is a UPI Collect & fake prize fraud. You NEVER need to enter your UPI PIN or approve a collect request to receive money—entering your PIN always deducts money from your bank account.",
    Hindi:
      "यह फर्जी इनाम और UPI कलेक्ट फ्रॉड है। पैसे प्राप्त करने के लिए कभी भी UPI PIN डालने की ज़रूरत नहीं होती—PIN डालने पर हमेशा आपके खाते से पैसे कटते हैं।",
    Marathi:
      "हा बनावट बक्षीस आणि UPI कलेक्ट घोटाळा आहे. पैसे मिळवण्यासाठी कधीही UPI PIN टाकण्याची गरज नसते—PIN टाकल्यास नेहमी तुमच्या खात्यातून पैसे वजा होतात.",
  },
  "Suspicious Message": {
    English:
      "This message contains urgency cues or unverified links often used in digital scams. Do not click external links or share OTPs/PINs until you verify directly inside the official app.",
    Hindi:
      "इस संदेश में जल्दबाज़ी का दबाव या संदिग्ध लिंक हैं जो अक्सर साइबर ठगी में दिखते हैं। आधिकारिक ऐप से पुष्टि किए बिना किसी लिंक पर क्लिक न करें और OTP साझा न करें।",
    Marathi:
      "या संदेशात घाई करण्याची सक्ती किंवा संशयास्पद लिंक आहेत. अधिकृत ॲपवर खात्री केल्याशिवाय कोणत्याही लिंकवर क्लिक करू नका किंवा OTP शेअर करू नका.",
  },
  "Safe Message": {
    English:
      "No common Indian cyber-fraud indicators, malicious links, or coercive payment traps were detected here. Stay cautious whenever someone unexpectedly asks for money, OTPs, or APK downloads.",
    Hindi:
      "इसमें कोई सामान्य साइबर धोखाधड़ी, खतरनाक लिंक या पैसे मांगने के संकेत नहीं मिले हैं। फिर भी अनजान व्यक्ति को कभी OTP या पैसे न दें।",
    Marathi:
      "यामध्ये कोणतेही सामान्य सायबर फसवणुकीचे संकेत किंवा धोकादायक लिंक आढळल्या नाहीत. तरीही अनोळखी व्यक्तीला कधीही OTP किंवा पैसे देऊ नका.",
  },
};

function getReason(typeKey, language) {
  const bucket = LOCALIZED_REASONS[typeKey] || LOCALIZED_REASONS["Suspicious Message"];
  return bucket[language] || bucket.English;
}

function buildComplaintDraft({ scamType, summary, redFlags, inputSnippet }) {
  const timestamp = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `To,
The Cyber Crime Cell / National Cyber Crime Reporting Portal (cybercrime.gov.in)

Subject: Urgent Complaint Regarding Suspected ${scamType}

Date & Time of Report: ${timestamp} IST
Incident Category: ${scamType}

1. Incident Summary:
${summary}

2. Suspicious Indicators Detected:
${redFlags.map((flag, idx) => `   ${idx + 1}. ${flag}`).join("\n")}

3. Evidence Excerpt:
"${(inputSnippet || "[Attached Screenshot / Voice Note Evidence]").slice(0, 320)}"

4. Complainant Details (Fill before submitting):
   - Full Name: [YOUR FULL NAME]
   - Mobile Number: [YOUR 10-DIGIT MOBILE NUMBER]
   - City / State: [YOUR CITY, STATE]
   - Bank / UPI App & Txn ID (if money lost): [DETAILS OR ₹0 LOST]

Kindly investigate and block the fraudulent numbers, links, UPI handles, or malicious files associated with this incident under NCRP / 1930 guidelines.

Sincerely,
[YOUR NAME]`;
}

export function runMockAnalysis({
  text = "",
  language = "English",
  inputType = "text",
  fileName = "",
}) {
  const combined = `${text} ${fileName}`.toLowerCase();
  const typeKey = detectType(combined);

  if (typeKey === "Digital Arrest") {
    const redFlags = [
      "Impersonates CBI / Police / Supreme Court warrant on call or video",
      "Uses illegal 'Digital Arrest' intimidation and forbids disconnecting",
      "Demands large 'verification / security deposit' transfer to a fraudulent account/UPI",
    ];
    return {
      risk_level: "HIGH RISK SCAM",
      risk_score: 98,
      scam_type: "Digital Arrest Extortion",
      plain_reason: getReason("Digital Arrest", language),
      red_flags: redFlags,
      next_steps: [
        "Hang up immediately — 'Digital Arrest' does not exist under Indian law.",
        "Do NOT break FDs or transfer any 'verification deposit' to any account or UPI ID.",
        "Inform a family member and call 1930 immediately to report the caller's number.",
      ],
      helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
      complaint_draft: buildComplaintDraft({
        scamType: "Digital Arrest Extortion",
        summary:
          "Callers impersonated CBI/police officers alleging money laundering and demanded funds under threat of 'Digital Arrest'.",
        redFlags,
        inputSnippet: text || fileName,
      }),
    };
  }

  if (typeKey === "Malicious APK Fraud") {
    const redFlags = [
      "Threatens tonight's electricity/utility disconnection to create panic",
      "Pushes an external '.apk' application download over WhatsApp/SMS",
      "Requests small ₹12 'verification payment' to capture UPI PIN or banking SMS",
    ];
    return {
      risk_level: "HIGH RISK SCAM",
      risk_score: 97,
      scam_type: "Fake Utility / Govt APK Malware",
      plain_reason: getReason("Malicious APK Fraud", language),
      red_flags: redFlags,
      next_steps: [
        "Do NOT download or open any '.apk' file sent on WhatsApp, Telegram, or SMS.",
        "If already installed, turn ON Airplane Mode immediately and uninstall the app.",
        "Check your electricity/utility bill only on the official provider app or website.",
        "Report the sender on Chakshu (sancharsaathi.gov.in) and dial 1930 if money moved.",
      ],
      helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
      complaint_draft: buildComplaintDraft({
        scamType: "Malicious APK / Fake Utility Bill Scam",
        summary:
          "Fraudulent utility disconnection threat attempting to trick user into installing a malicious .apk file to steal OTPs and funds.",
        redFlags,
        inputSnippet: text || fileName,
      }),
    };
  }

  if (typeKey === "Mule Account / UPI Racket") {
    const redFlags = [
      "Offers daily commission for 'renting' out savings/current bank account or UPI",
      "Requests netbanking credentials and SIM/SMS forwarding access",
      "Classic money-mule laundering scheme tied to multi-state cyber fraud",
    ];
    return {
      risk_level: "HIGH RISK SCAM",
      risk_score: 96,
      scam_type: "Mule Account / UPI Laundering",
      plain_reason: getReason("Mule Account / UPI Racket", language),
      red_flags: redFlags,
      next_steps: [
        "Never rent, lend, or share your bank account, SIM card, or UPI ID for commission.",
        "Do NOT dial any SIM call/SMS forwarding USSD codes requested on Telegram/WhatsApp.",
        "Block the recruiter handle and report the incident to 1930 / cybercrime.gov.in.",
      ],
      helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
      complaint_draft: buildComplaintDraft({
        scamType: "Mule Account Recruitment Fraud",
        summary:
          "Suspected cyber-fraud syndicate attempting to rent citizen bank accounts and SIM/UPI access for commission-based money laundering.",
        redFlags,
        inputSnippet: text || fileName,
      }),
    };
  }

  if (typeKey === "Phishing & Card Theft") {
    const redFlags = [
      "Uses urgent hook (free New Year voucher, OTT renewal failure, or KYC block)",
      "Directs to a spoofed non-official domain (.xyz / lookalike link)",
      "Attempts to harvest banking OTP, debit/credit card number, or CVV",
    ];
    return {
      risk_level: "HIGH RISK SCAM",
      risk_score: 94,
      scam_type: "Phishing Link / Credential Theft",
      plain_reason: getReason("Phishing & Card Theft", language),
      red_flags: redFlags,
      next_steps: [
        "Do NOT open the link or enter your card number, CVV, or OTP.",
        "Check subscription or bank status directly inside the official app—never via SMS/email links.",
        "If card details were entered, block your card immediately in your banking app and call 1930.",
      ],
      helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
      complaint_draft: buildComplaintDraft({
        scamType: "Phishing Link & Card/OTP Theft",
        summary:
          "Spoofed greeting/renewal/KYC link designed to steal banking OTPs or card CVV credentials.",
        redFlags,
        inputSnippet: text || fileName,
      }),
    };
  }

  if (typeKey === "UPI Collect Fraud") {
    const redFlags = [
      "Unsolicited lottery/prize claim asking user to approve a UPI Collect request",
      "Asks you to enter UPI PIN to 'receive' prize money (PIN always debits money)",
    ];
    return {
      risk_level: "HIGH RISK SCAM",
      risk_score: 95,
      scam_type: "UPI Collect Fraud",
      plain_reason: getReason("UPI Collect Fraud", language),
      red_flags: redFlags,
      next_steps: [
        "Decline any pending UPI Collect request in GPay, PhonePe, or Paytm.",
        "Remember: UPI PIN is NEVER needed to receive money.",
        "Call 1930 immediately if any amount was deducted.",
      ],
      helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
      complaint_draft: buildComplaintDraft({
        scamType: "UPI Collect / Fake Prize Fraud",
        summary:
          "Fraudulent prize claim attempting to trick victim into approving a UPI Collect debit request.",
        redFlags,
        inputSnippet: text || fileName,
      }),
    };
  }

  if (typeKey === "Suspicious Message") {
    const redFlags = [
      "Contains unverified URL, urgent deadline, or unknown UPI/contact handle",
      "Sender authenticity could not be verified against official channels",
    ];
    return {
      risk_level: "SUSPICIOUS",
      risk_score: 64,
      scam_type: "Suspicious Link / Message",
      plain_reason: getReason("Suspicious Message", language),
      red_flags: redFlags,
      next_steps: [
        "Avoid clicking links or calling numbers inside the message.",
        "Verify independently via the official company/bank app.",
      ],
      helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
      complaint_draft: buildComplaintDraft({
        scamType: "Suspected Digital Fraud",
        summary: "Message flagged for suspicious urgency cues or unverified external links.",
        redFlags,
        inputSnippet: text || fileName,
      }),
    };
  }

  const safeFlags =
    inputType === "image" || inputType === "audio"
      ? [
          "Demo Fallback cannot inspect raw pixels/audio—ensure GEMINI_API_KEY is active for live multimodal Gemini analysis.",
        ]
      : ["No phishing URLs, malicious APKs, or coercive payment demands detected."];

  return {
    risk_level: "SAFE",
    risk_score: 10,
    scam_type: "Safe Message",
    plain_reason: getReason("Safe Message", language),
    red_flags: safeFlags,
    next_steps: [
      "No immediate fraud markers found; remain cautious with unknown payment requests.",
    ],
    helpline: "1930 (National Cyber Crime Helpline) / cybercrime.gov.in",
    complaint_draft: buildComplaintDraft({
      scamType: "Precautionary Check",
      summary: "No immediate scam indicators found during check.",
      redFlags: safeFlags,
      inputSnippet: text || fileName,
    }),
  };
}

function detectType(combined) {
  if (/\.apk\b|msedcl|electricity.*disconnect|bill.*disconnect|utility.*apk/.test(combined)) {
    return "Malicious APK Fraud";
  }
  if (/digital arrest|cbi|crime branch|fedex|money laundering|supreme court warrant|security deposit|escrow/.test(combined)) {
    return "Digital Arrest";
  }
  if (/rent.*account|commission|mule|game settlement|sim forwarding|netbanking login/.test(combined)) {
    return "Mule Account / UPI Racket";
  }
  if (/new year|gift voucher|netflix|prime|ott|cvv|kyc|yono|account.*block|billing-renew/.test(combined)) {
    return "Phishing & Card Theft";
  }
  if (/lottery|kbc|lucky draw|upi pin|collect|accept.*request/.test(combined)) {
    return "UPI Collect Fraud";
  }
  if (/http[s]?:\/\/|bit\.ly|\.xyz|\.top|otp|urgent|@ybl|@okaxis|@okicici/.test(combined)) {
    return "Suspicious Message";
  }
  return "Safe Message";
}
