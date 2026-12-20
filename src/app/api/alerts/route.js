import { NextResponse } from "next/server";
import { SCAM_ALERTS_DEC_2026, CATEGORY_GUIDANCE } from "@/lib/samples";

// 15-minute server-side memory cache for fast loads
const CACHE_TTL_MS = 15 * 60 * 1000;
let cachedPayload = null;
let cachedAtMs = 0;

const CATEGORY_FEEDS = [
  {
    category: "Digital Arrest",
    severity: "critical",
    severityLabel: "Critical",
    images: ["/alerts/digital-arrest.png"],
    query: '"digital arrest" scam India when:14d',
  },
  {
    category: "Phishing Links",
    severity: "high",
    severityLabel: "High Alert",
    images: ["/alerts/new-year-links.png", "/alerts/ott-phishing.png"],
    query: '("phishing" OR "KYC scam" OR "fake link" OR "OTP fraud") India when:14d',
  },
  {
    category: "Fake APKs",
    severity: "critical",
    severityLabel: "Critical",
    images: ["/alerts/fake-apk.png"],
    query: '("APK scam" OR "malicious APK" OR "WhatsApp APK" OR "electricity bill scam") India when:30d',
  },
  {
    category: "Mule/UPI",
    severity: "critical",
    severityLabel: "Critical",
    images: ["/alerts/mule-account.png"],
    query: '("mule account" OR "UPI fraud" OR "UPI scam") India when:14d',
  },
];

function decodeHtmlEntities(str = "") {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;|&#x27;|&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "—")
    .replace(/&#8377;/g, "₹")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/\s+/g, " ")
    .trim();
}

function formatShortDateIST(dateObj) {
  return dateObj.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTimeIST(dateObj) {
  return dateObj.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function relativeTimeFromNow(pubDateObj, nowObj) {
  const diffMs = Math.max(0, nowObj.getTime() - pubDateObj.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function buildCategoryAdvisory(category, source, cleanTitle) {
  const amountMatch = cleanTitle.match(/₹\s?[\d,.]+\s?(?:crore|cr|lakh|lakhs)?/i) ||
    cleanTitle.match(/rs\.?\s?[\d,.]+\s?(?:crore|cr|lakh|lakhs)?/i);
  const amountNote = amountMatch ? ` (${amountMatch[0].trim()} reported)` : "";

  switch (category) {
    case "Digital Arrest":
      return `Reported via ${source}${amountNote}. Law enforcement and CBI never conduct video-call arrests or demand 'verification deposits' via bank/UPI.`;
    case "Fake APKs":
      return `Reported via ${source}${amountNote}. Never install '.apk' files sent on WhatsApp or SMS claiming utility bill updates, challans, or govt KYC.`;
    case "Mule/UPI":
      return `Reported via ${source}${amountNote}. Avoid renting bank accounts for commission or approving unknown UPI Collect / PIN requests.`;
    default:
      return `Reported via ${source}${amountNote}. Avoid clicking unverified SMS, WhatsApp, or email links requesting banking OTPs, PAN/KYC, or card CVV details.`;
  }
}

function buildSimulatedScamForHeadline(category, cleanTitle) {
  switch (category) {
    case "Digital Arrest":
      return `[Simulated Scam Based on "${cleanTitle.slice(0, 70)}..."]: Main Cyber Crime / CBI Investigation Cell se bol raha hoon. Aapke Aadhaar 4821 9034 1120 se judey bank account par money-laundering warrant nikla hai. Aap abhi Digital Arrest mein hain—call cut mat karna aur turant verification deposit UPI ID cbi.escrow.verify@okicici par transfer karein.`;
    case "Fake APKs":
      return `[Simulated Scam Based on "${cleanTitle.slice(0, 70)}..."]: URGENT NOTICE: Your electricity / e-parivahan service will be suspended tonight at 9:30 PM. Download & install Official_Verification_Update_v4.apk sent below and pay ₹10 verification charge via UPI desk.verify@ybl or call +91 98204 51923.`;
    case "Mule/UPI":
      return `[Simulated Scam Based on "${cleanTitle.slice(0, 70)}..."]: Instant Payout Alert! Apna bank account 309182746510 daily settlement ke liye connect karein aur roz ₹10,000 commission paayein—ya prize claim karne ke liye PhonePe par aaya ₹1,999 UPI Collect request ACCEPT karke apna UPI PIN enter karein. Contact: +91 97650 88312`;
    default:
      return `[Simulated Scam Based on "${cleanTitle.slice(0, 70)}..."]: URGENT ALERT: Your account / subscription verification failed today. Click http://india-kyc-secure-verify24.xyz/login immediately and enter your mobile +91 98114 22098 and OTP 482910 to prevent permanent suspension.`;
  }
}

function parseRssItems(xml, feedMeta, nowObj) {
  const itemBlocks = xml.match(/<item>([\s\S]*?)<\/item>/gi) || [];
  const candidates = [];

  for (let i = 0; i < Math.min(itemBlocks.length, 30); i++) {
    const block = itemBlocks[i];
    const rawTitle = (block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "";
    const rawLink = (block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || "";
    const rawPubDate = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || "";
    const rawSource = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || "";
    const rawDesc = (block.match(/<description>([\s\S]*?)<\/description>/i) || [])[1] || "";

    // Extract related coverage lines from Google News RSS <li> blocks if present
    const decodedDesc = decodeHtmlEntities(rawDesc);
    const liMatches = decodedDesc.match(/<li[^>]*>([\s\S]*?)<\/li>/gi) || [];
    const relatedLines = liMatches
      .map((li) => decodeHtmlEntities(li.replace(/<[^>]*>/g, " ")))
      .filter((txt) => txt.length > 20)
      .slice(0, 3);

    let title = decodeHtmlEntities(rawTitle);
    let source = decodeHtmlEntities(rawSource);

    // Strip trailing " - Source Name" from Google News titles
    if (source && title.endsWith(` - ${source}`)) {
      title = title.slice(0, -(` - ${source}`.length)).trim();
    } else if (!source && title.includes(" - ")) {
      const lastDash = title.lastIndexOf(" - ");
      source = title.slice(lastDash + 3).trim();
      title = title.slice(0, lastDash).trim();
    }

    if (!title || title.length < 18) continue;

    const pubDateObj = rawPubDate ? new Date(rawPubDate.trim()) : nowObj;
    const validPubDate = Number.isNaN(pubDateObj.getTime()) ? nowObj : pubDateObj;

    candidates.push({
      title,
      source: source || "India Cyber News",
      url: decodeHtmlEntities(rawLink),
      pubDateObj: validPubDate,
      relatedLines,
    });
  }

  // Sort newest-first so breaking stories from today/yesterday always surface first
  candidates.sort((a, b) => b.pubDateObj.getTime() - a.pubDateObj.getTime());

  return candidates.slice(0, 4).map((c, idx) => {
    const coverImage = feedMeta.images[idx % feedMeta.images.length];
    const isCritical = /crore|lakh|arrest|hack|racket|apk|malware|cbi|police/i.test(c.title);
    const guide = CATEGORY_GUIDANCE[feedMeta.category] || CATEGORY_GUIDANCE["Phishing Links"];
    const summaryText = buildCategoryAdvisory(feedMeta.category, c.source, c.title);

    const defaultKeyPoints = [
      `${c.source} reported: "${c.title}".`,
      ...(c.relatedLines.length > 0
        ? c.relatedLines.slice(0, 1)
        : [`Categorized under ${feedMeta.category} (${isCritical ? "Critical" : feedMeta.severityLabel} alert across India).`]),
      guide.whatToDo[0],
    ];

    return {
      id: `live-${feedMeta.category.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${idx}-${c.pubDateObj.getTime()}`,
      title: c.title,
      category: feedMeta.category,
      severity: isCritical ? "critical" : feedMeta.severity,
      severityLabel: isCritical ? "Critical" : feedMeta.severityLabel,
      date: formatShortDateIST(c.pubDateObj),
      publishedAt: c.pubDateObj.toISOString(),
      updatedAt: nowObj.toISOString(),
      updatedText: `Published ${formatTimeIST(c.pubDateObj)} IST • ${relativeTimeFromNow(c.pubDateObj, nowObj)}`,
      source: c.source,
      url: c.url,
      image: coverImage,
      imageAlt: `${feedMeta.category} cyber fraud news alert`,
      summary: summaryText,
      keyPoints: defaultKeyPoints,
      cause: guide.cause,
      whatNotToDo: guide.whatNotToDo,
      whatToDo: guide.whatToDo,
      relatedLines: c.relatedLines,
      sampleTab: "text",
      sampleText: buildSimulatedScamForHeadline(feedMeta.category, c.title),
    };
  });
}

async function fetchGoogleNewsIndiaLive(nowObj) {
  const results = await Promise.allSettled(
    CATEGORY_FEEDS.map(async (feedMeta) => {
      const encoded = encodeURIComponent(feedMeta.query);
      const url = `https://news.google.com/rss/search?q=${encoded}&hl=en-IN&gl=IN&ceid=IN:en`;
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SatarkScamShield/1.0",
          Accept: "application/rss+xml, application/xml, text/xml",
        },
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`RSS HTTP ${res.status}`);
      }
      const xml = await res.text();
      return parseRssItems(xml, feedMeta, nowObj);
    })
  );

  const seenTitleKeys = new Set();
  const buckets = [];

  for (const r of results) {
    if (r.status !== "fulfilled" || !Array.isArray(r.value)) continue;
    const dedupedForCategory = [];
    for (const item of r.value) {
      const normKey = item.title
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 42);
      if (seenTitleKeys.has(normKey)) continue;
      seenTitleKeys.add(normKey);
      dedupedForCategory.push(item);
      if (dedupedForCategory.length >= 3) break;
    }
    buckets.push(dedupedForCategory);
  }

  // Interleave rounds across categories so "All" has diverse categories & sort top items by recency
  const combined = buckets.flat().sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return combined;
}

function classifyHeadlineCategory(text = "") {
  const lower = text.toLowerCase();
  if (/digital arrest|cbi|skype|video call|extort|warrant/.test(lower)) {
    return CATEGORY_FEEDS[0];
  }
  if (/apk|malware|electricity|challan|screen.?shar/.test(lower)) {
    return CATEGORY_FEEDS[2];
  }
  if (/mule|upi|launder|bank account/.test(lower)) {
    return CATEGORY_FEEDS[3];
  }
  return CATEGORY_FEEDS[1];
}

async function fetchGNewsLive(apiKey, nowObj) {
  const query = encodeURIComponent(
    '"digital arrest" OR "cyber fraud" OR "UPI scam" OR "phishing" OR "APK scam"'
  );
  const url = `https://gnews.io/api/v4/search?q=${query}&country=in&lang=en&max=10&sortby=publishedAt&apikey=${apiKey}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GNews HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.articles) || data.articles.length === 0) {
    throw new Error("No GNews articles returned");
  }

  return data.articles.map((art, idx) => {
    const meta = classifyHeadlineCategory(`${art.title} ${art.description || ""}`);
    const pubDate = art.publishedAt ? new Date(art.publishedAt) : nowObj;
    const cleanTitle = (art.title || "").replace(/\s+-\s+[^-]+$/, "").trim();
    const sourceName = art.source?.name || "India News";

    const guide = CATEGORY_GUIDANCE[meta.category] || CATEGORY_GUIDANCE["Phishing Links"];
    const summaryText =
      art.description?.slice(0, 190) ||
      buildCategoryAdvisory(meta.category, sourceName, cleanTitle);

    return {
      id: `gnews-${idx}-${pubDate.getTime()}`,
      title: cleanTitle,
      category: meta.category,
      severity: meta.severity,
      severityLabel: meta.severityLabel,
      date: formatShortDateIST(pubDate),
      publishedAt: pubDate.toISOString(),
      updatedAt: nowObj.toISOString(),
      updatedText: `Published ${formatTimeIST(pubDate)} IST (${relativeTimeFromNow(pubDate, nowObj)})`,
      source: sourceName,
      url: art.url || "",
      image: art.image || meta.images[idx % meta.images.length],
      imageAlt: cleanTitle,
      summary: summaryText,
      keyPoints: [
        `${sourceName}: ${cleanTitle}.`,
        summaryText,
        guide.whatToDo[0],
      ],
      cause: guide.cause,
      whatNotToDo: guide.whatNotToDo,
      whatToDo: guide.whatToDo,
      sampleTab: "text",
      sampleText: buildSimulatedScamForHeadline(meta.category, cleanTitle),
    };
  });
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get("refresh") === "1";
  const now = new Date();

  if (
    !forceRefresh &&
    cachedPayload &&
    now.getTime() - cachedAtMs < CACHE_TTL_MS
  ) {
    return NextResponse.json({
      ...cachedPayload,
      cached: true,
    });
  }

  const gnewsKey = process.env.GNEWS_API_KEY?.trim();

  try {
    let alerts = [];
    let provider = "Google News India RSS (Live)";

    if (gnewsKey) {
      try {
        alerts = await fetchGNewsLive(gnewsKey, now);
        provider = "GNews India API (Live)";
      } catch {
        alerts = await fetchGoogleNewsIndiaLive(now);
      }
    } else {
      alerts = await fetchGoogleNewsIndiaLive(now);
    }

    if (!alerts || alerts.length === 0) {
      throw new Error("Empty live feed");
    }

    const syncedAtIST =
      now.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }) + " IST";

    const payload = {
      alerts,
      mode: "live",
      provider,
      updatedAtISO: now.toISOString(),
      updatedAtIST: syncedAtIST,
    };

    cachedPayload = payload;
    cachedAtMs = now.getTime();

    return NextResponse.json({ ...payload, cached: false });
  } catch (err) {
    console.error("Live news fetch failed, serving curated Dec 2026 advisories:", err?.message);
    const fallbackSyncedIST =
      now.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }) + " IST";

    return NextResponse.json({
      alerts: SCAM_ALERTS_DEC_2026,
      mode: "fallback",
      provider: "Curated Cyber Police Advisories (Offline Fallback)",
      updatedAtISO: now.toISOString(),
      updatedAtIST: fallbackSyncedIST,
      cached: false,
    });
  }
}
