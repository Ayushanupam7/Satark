"use client";

import { useState, useEffect } from "react";
import {
  PhoneCall,
  ExternalLink,
  Copy,
  Check,
  Download,
  Bookmark,
  UserCheck,
  FileText,
  Mail,
  UserPlus,
  X,
} from "lucide-react";
import {
  getCurrentUser,
  getComplainantDetails,
  saveComplainantDetails,
  getMissingComplainantFields,
  subscribeAuthChange,
  personalizeComplaintDraft,
  saveComplaintDraft,
} from "@/lib/authStore";

export default function ActionCard({ result, onRequireAuth }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [details, setDetails] = useState({
    fullName: "",
    phone: "",
    email: "",
    cityState: "",
  });
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Quick inline user-details prompt state
  const [showDetailsForm, setShowDetailsForm] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // "save" | "copy" | "download" | "mail" | null
  const [formState, setFormState] = useState({
    fullName: "",
    phone: "",
    email: "",
    cityState: "",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const syncDetails = () => {
      const user = getCurrentUser();
      const info = getComplainantDetails() || {};
      setCurrentUser(user);
      setDetails({
        fullName: info.fullName || "",
        phone: info.phone || "",
        email: info.email || "",
        cityState: info.cityState || "",
      });
      setDraft((prev) => personalizeComplaintDraft(prev, info));
    };

    syncDetails();
    return subscribeAuthChange(syncDetails);
  }, []);

  useEffect(() => {
    if (result?.complaint_draft) {
      const info = getComplainantDetails() || {};
      setDraft(personalizeComplaintDraft(result.complaint_draft, info));
      setCopied(false);
      setSavedToast(false);
      setShowDetailsForm(false);
      setPendingAction(null);
      setFormError("");
    }
  }, [result]);

  if (!result) return null;

  const isSafe = result.risk_level === "SAFE";
  const missingFields = getMissingComplainantFields(details);
  const hasAllDetails = missingFields.length === 0;

  const executeCopy = async (textToUse) => {
    try {
      await navigator.clipboard.writeText(textToUse);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.getElementById("complaint-draft-textarea");
      if (textarea) {
        textarea.select();
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const executeDownload = (textToUse) => {
    const blob = new Blob([textToUse], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `satark-1930-complaint-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const executeMail = (textToUse) => {
    const subject = encodeURIComponent(
      `Cybercrime Complaint: ${result.scam_type || "Suspected Digital Fraud"}`
    );
    const body = encodeURIComponent(textToUse);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const executeSave = (textToUse) => {
    const user = getCurrentUser();
    if (!user) {
      onRequireAuth?.({
        draftText: textToUse,
        scamType: result.scam_type,
        riskLevel: result.risk_level,
        riskScore: result.risk_score,
      });
      return;
    }

    saveComplaintDraft({
      userId: user.id,
      scamType: result.scam_type,
      riskLevel: result.risk_level,
      riskScore: result.risk_score,
      draftText: textToUse,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const runAction = (actionType, textToUse) => {
    if (actionType === "copy") executeCopy(textToUse);
    else if (actionType === "download") executeDownload(textToUse);
    else if (actionType === "mail") executeMail(textToUse);
    else if (actionType === "save") executeSave(textToUse);
  };

  const openDetailsPrompt = (actionType = null) => {
    const currentInfo = getComplainantDetails() || {};
    setFormState({
      fullName: currentInfo.fullName || "",
      phone: currentInfo.phone || "",
      email: currentInfo.email || "",
      cityState: currentInfo.cityState || "",
    });
    setFormError("");
    setPendingAction(actionType);
    setShowDetailsForm(true);
  };

  const handleActionWithDetailsCheck = (actionType) => {
    const currentInfo = getComplainantDetails() || {};
    const missing = getMissingComplainantFields(currentInfo);

    if (missing.length > 0) {
      openDetailsPrompt(actionType);
      return;
    }

    const personalized = personalizeComplaintDraft(draft, currentInfo);
    setDraft(personalized);
    runAction(actionType, personalized);
  };

  const handleSubmitDetails = (e) => {
    e.preventDefault();
    setFormError("");

    if (!formState.fullName.trim() || !formState.phone.trim()) {
      setFormError("Please enter at least your Full Name and Mobile Number.");
      return;
    }

    const saved = saveComplainantDetails(formState);
    const updatedDraft = personalizeComplaintDraft(draft, saved);
    setDetails({
      fullName: saved.fullName || "",
      phone: saved.phone || "",
      email: saved.email || "",
      cityState: saved.cityState || "",
    });
    setDraft(updatedDraft);
    setShowDetailsForm(false);

    if (pendingAction) {
      const next = pendingAction;
      setPendingAction(null);
      runAction(next, updatedDraft);
    }
  };

  const handleSkipDetailsAndContinue = () => {
    setShowDetailsForm(false);
    if (pendingAction) {
      const next = pendingAction;
      setPendingAction(null);
      runAction(next, draft);
    }
  };

  const actionLabelMap = {
    mail: "prepare your email draft",
    copy: "copy your complaint draft",
    download: "download your complaint draft",
    save: "save your complaint draft",
  };

  return (
    <div className="space-y-4">
      {/* Prominent 1930 National Helpline Card */}
      <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-white dark:to-[#0F172A] p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-[#F59E0B]">
              National Cyber Crime Reporting Portal
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {isSafe ? "1930 Helpline & NCRP" : "Dial 1930 — Golden Hour"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isSafe
                ? "Keep 1930 handy if any follow-up asks for money, OTPs, or APK downloads."
                : "Reporting immediately helps banks freeze fraudulent accounts before funds are withdrawn."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="tel:1930"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/15 transition-colors"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Call 1930</span>
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:border-[#F59E0B] transition-colors"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Editable 1930 Complaint Draft Studio */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
        {/* Studio Toolbar */}
        <div className="flex flex-col gap-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[#F59E0B] shrink-0" />
                <label
                  htmlFor="complaint-draft-textarea"
                  className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate cursor-pointer"
                >
                  1930 Complaint Draft
                </label>
              </div>

              {hasAllDetails ? (
                <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <UserCheck className="h-3 w-3 shrink-0" />
                    <span className="truncate max-w-[180px]">
                      Filled for {details.fullName}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => openDetailsPrompt(null)}
                    className="font-semibold text-slate-500 hover:text-[#F59E0B] underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openDetailsPrompt(null)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-[#F59E0B] hover:underline cursor-pointer mt-0.5"
                >
                  <UserPlus className="h-3 w-3 shrink-0" />
                  <span>Add your details for draft &amp; mail</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleActionWithDetailsCheck("mail")}
                title="Open email draft with your details"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Mail</span>
              </button>

              <button
                type="button"
                onClick={() => handleActionWithDetailsCheck("save")}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  savedToast
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "border-[#F59E0B]/60 bg-[#F59E0B]/15 text-amber-800 dark:text-amber-300 hover:bg-[#F59E0B]/25"
                }`}
              >
                {savedToast ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{currentUser ? "Save" : "Save"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleActionWithDetailsCheck("copy")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleActionWithDetailsCheck("download")}
                title="Download as .txt file"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>.txt</span>
              </button>
            </div>
          </div>
        </div>

        {/* Inline Ask-for-User-Details Form when details are missing */}
        {showDetailsForm && (
          <form
            onSubmit={handleSubmitDetails}
            className="border-b border-amber-500/35 bg-amber-500/8 p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <UserPlus className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Add Your Details for This Draft</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  {pendingAction
                    ? `Fill these once to auto-complete & ${actionLabelMap[pendingAction]}.`
                    : "Saved locally so future complaint drafts & emails fill automatically."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowDetailsForm(false);
                  setPendingAction(null);
                }}
                aria-label="Close details form"
                className="rounded-lg p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Full Name *"
                value={formState.fullName}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, fullName: e.target.value }))
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
              />
              <input
                type="tel"
                placeholder="Mobile Number * (+91 ...)"
                value={formState.phone}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, phone: e.target.value }))
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={formState.email}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, email: e.target.value }))
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
              />
              <input
                type="text"
                placeholder="City, State"
                value={formState.cityState}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, cityState: e.target.value }))
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            {formError && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {pendingAction ? (
                <button
                  type="button"
                  onClick={handleSkipDetailsAndContinue}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
                >
                  Skip &amp; continue
                </button>
              ) : (
                <span className="text-[11px] text-slate-500">
                  Stored locally only
                </span>
              )}

              <button
                type="submit"
                className="rounded-lg bg-[#F59E0B] px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                {pendingAction ? "Apply & Continue" : "Save Details to Draft"}
              </button>
            </div>
          </form>
        )}

        <textarea
          id="complaint-draft-textarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={13}
          className="w-full bg-transparent p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 focus:outline-none resize-y"
        />
      </div>
    </div>
  );
}
