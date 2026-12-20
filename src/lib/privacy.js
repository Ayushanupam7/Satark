/**
 * Local Privacy Mode (On-Device Gemma) redaction utilities.
 * Masks sensitive Indian PII (phone numbers, OTPs, UPI IDs, bank account numbers)
 * locally in the browser BEFORE any text leaves the device.
 */

export function redactSensitiveText(input) {
  if (!input || typeof input !== "string") {
    return { redactedText: "", redactionCount: 0, categories: [] };
  }

  let text = input;
  let redactionCount = 0;
  const categories = new Set();

  const replaceAndCount = (regex, label, replacer) => {
    text = text.replace(regex, (...args) => {
      redactionCount += 1;
      categories.add(label);
      return typeof replacer === "function" ? replacer(...args) : replacer;
    });
  };

  // 1. UPI IDs (e.g., rahul@okicici, 9876543210@ybl, helpdesk@paytm, kyc@upi)
  replaceAndCount(
    /\b[a-zA-Z0-9._-]{2,}@(?:okaxis|okicici|okhdfcbank|oksbi|ybl|ibl|axl|paytm|upi|apl|sbi|icici|hdfcbank|axisbank|kotak|indus|airtel|jio|fbl|barodampay)\b/gi,
    "UPI ID",
    "[REDACTED]"
  );

  // 2. OTPs / PINs with context (e.g., "OTP is 482910", "OTP: 1234", "PIN 9012")
  replaceAndCount(
    /\b(otp|one[\s-]?time[\s-]?password|pin|mpin|cvv)\s*[:=\-is]*\s*(\d{4,6})\b/gi,
    "OTP/PIN",
    (_, prefix) => `${prefix} [REDACTED]`
  );

  // 3. Indian phone numbers (+91 98765 43210, 09876543210, 9876543210)
  replaceAndCount(
    /(?:\+91[\s-]?|\b0)?\b[6-9]\d{4}[\s-]?\d{5}\b/g,
    "Phone Number",
    "[REDACTED]"
  );

  // 4. Bank account / Aadhaar / long numeric IDs (11 to 18 digits, optionally space/hyphen separated)
  replaceAndCount(
    /\b\d(?:[\s-]?\d){10,17}\b/g,
    "Account/ID Number",
    "[REDACTED]"
  );

  // Clean up false positive count if account regex returned match unchanged
  const actualRedactions = (text.match(/\[REDACTED\]/g) || []).length;

  return {
    redactedText: text,
    redactionCount: actualRedactions || redactionCount,
    categories: Array.from(categories),
  };
}
