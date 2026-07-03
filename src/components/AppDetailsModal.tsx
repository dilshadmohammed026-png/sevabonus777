import React, { useState, useEffect } from "react";
import { X, Star, Copy, Check, Download, AlertCircle, Globe, ShieldCheck, Zap, Info, Upload, CheckCircle, RefreshCw, Trophy, Mail, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GameApp, Advertisement, ScreenshotTask } from "../types";
import { incrementClick, getScreenshotTasks } from "../dbService";
import { AdRenderer } from "./AdRenderer";
import { t } from "../lib/i18n";

interface AppDetailsModalProps {
  game: GameApp | null;
  onClose: () => void;
  globalReferralCode?: string;
  onTrackAction?: () => void;
  ads?: Advertisement[];
  currentLanguage: string;
  onSaveScreenshotTask?: (task: ScreenshotTask) => Promise<void>;
}

export const AppDetailsModal: React.FC<AppDetailsModalProps> = ({
  game,
  onClose,
  globalReferralCode,
  onTrackAction,
  ads = [],
  currentLanguage,
  onSaveScreenshotTask
}) => {
  const [copied, setCopied] = useState(false);

  // Join Mission States
  const [userEmail, setUserEmail] = useState("");
  const [upiId, setUpiId] = useState("");
  const [screenshotProof, setScreenshotProof] = useState("");
  const [localTask, setLocalTask] = useState<ScreenshotTask | null>(null);
  const [isLoadingTask, setIsLoadingTask] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Load any existing task for this app on mount/game change
  useEffect(() => {
    if (!game) return;
    
    const fetchExistingTask = async () => {
      setIsLoadingTask(true);
      try {
        const allTasks = await getScreenshotTasks();
        const existing = allTasks.find(t => t.appId === game.id);
        if (existing) {
          setLocalTask(existing);
          setUserEmail(existing.userId);
          if (existing.upiId) setUpiId(existing.upiId);
        } else {
          setLocalTask(null);
        }
      } catch (err) {
        console.warn("Failed to load existing screenshot task:", err);
      } finally {
        setIsLoadingTask(false);
      }
    };

    fetchExistingTask();
  }, [game]);

  if (!game) return null;

  const refUrl = game.referralUrl || "";
  const finalReferralUrl = globalReferralCode && refUrl
    ? `${refUrl}${refUrl.includes("?") ? "&" : "?"}code=${globalReferralCode}`
    : refUrl;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(finalReferralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleScreenshotFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 600;
        const scale = Math.min(maxW / img.width, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setScreenshotProof(canvas.toDataURL("image/webp", 0.75));
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // 1. Join Now button clicks
  const handleJoinMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail.trim() || !userEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const newTask: ScreenshotTask = {
      id: "task_" + game.id + "_" + Date.now(),
      appId: game.id,
      appName: game.name,
      userId: userEmail.trim(),
      upiId: upiId.trim() || undefined,
      status: "Joined",
      submittedAt: new Date().toISOString()
    };

    try {
      if (onSaveScreenshotTask) {
        await onSaveScreenshotTask(newTask);
      }
      setLocalTask(newTask);
      setSuccessMsg("Success! You have joined the premium mission.");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to join mission. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Proof uploads
  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!screenshotProof) {
      setErrorMsg("Please upload your level completion screenshot.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    if (!localTask) return;

    const updatedTask: ScreenshotTask = {
      ...localTask,
      screenshotUrl: screenshotProof,
      status: "Pending", // Now pending admin verification
      submittedAt: new Date().toISOString()
    };

    try {
      if (onSaveScreenshotTask) {
        await onSaveScreenshotTask(updatedTask);
      }
      setLocalTask(updatedTask);
      setSuccessMsg("Verification proof submitted successfully!");
      setScreenshotProof("");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to submit proof. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadClick = async () => {
    try {
      await incrementClick(game.id, game.isAPK ? "apk" : "referral");
      if (onTrackAction) onTrackAction();
    } catch (err) {
      console.warn("Analytics tracking skipped:", err);
    }
    const finalUrl = game.isAPK ? game.apkUrl : finalReferralUrl;
    window.open(finalUrl, "_blank", "noopener,noreferrer");
  };

  const starRating = Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={`h-3.5 w-3.5 ${
        i < Math.round(game.rating || 4.8)
          ? "fill-amber-400 text-amber-400"
          : "text-zinc-700"
      }`}
    />
  ));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
        />

        {/* Modal Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-emerald-500/20 bg-zinc-950 text-white shadow-2xl scrollbar-thin shadow-[0_0_50px_rgba(16,185,129,0.15)]"
        >
          {/* Close Button Header Row */}
          <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded">
              {t(`nav.${game.category.toLowerCase().replace(/\s+/g, "")}`, currentLanguage) || game.category}
            </span>
            
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-400 hover:text-white hover:border-emerald-500/35 transition-all cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 md:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {/* App Icon */}
              <img
                src={game.iconUrl}
                alt={game.name}
                className="h-16 w-16 rounded-2xl object-cover border border-white/10 shadow-lg flex-shrink-0"
              />
              {/* Title Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-outfit text-xl font-black tracking-wide text-white uppercase">
                    {game.name}
                  </h2>
                  {game.isVerified && (
                    <span className="flex items-center gap-1 rounded bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-400 uppercase">
                      <ShieldCheck className="h-3 w-3" />
                      {t("card.verified", currentLanguage)}
                    </span>
                  )}
                </div>
                
                {game.rating && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <div className="flex">{starRating}</div>
                    <span className="text-xs font-bold text-amber-400">
                      {game.rating} Score
                    </span>
                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wide">
                      ({game.reviewsCount.toLocaleString()} votes)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Premium Welcome Offer Callout (Themed to Gold & Emerald) */}
            {(game.bonusAmount || game.signupBonus) && (
              <div className="mt-6 flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 to-zinc-950/20 border border-emerald-500/20 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                    <Zap className="h-5 w-5 fill-amber-400/10" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black uppercase text-white tracking-widest">{t("modal.active_bonus", currentLanguage)}</h5>
                    <p className="text-[11px] text-zinc-400">{t("modal.active_bonus_desc", currentLanguage)}</p>
                  </div>
                </div>
                <span className="rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 px-4 py-1.5 text-xs font-black uppercase text-black shadow-md">
                  {game.bonusAmount || game.signupBonus}
                </span>
              </div>
            )}

            {/* Official Bonus & Withdrawal Parameters Bento Grid */}
            <div className="mt-6 border-t border-white/5 pt-5">
              <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-3">
                Bonus & Withdrawal Details
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-3 flex flex-col justify-between min-h-[64px]">
                  <span className="text-[8px] uppercase tracking-wider text-zinc-500 font-bold">Signup Bonus</span>
                  <span className="text-xs font-black text-white mt-1">🎁 {game.bonusAmount || game.signupBonus || "₹51"}</span>
                </div>
                <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-3 flex flex-col justify-between min-h-[64px]">
                  <span className="text-[8px] uppercase tracking-wider text-zinc-500 font-bold">Welcome Bonus</span>
                  <span className="text-xs font-black text-white mt-1">⭐ {game.welcomeBonus || "₹100"}</span>
                </div>
                <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-3 flex flex-col justify-between min-h-[64px]">
                  <span className="text-[8px] uppercase tracking-wider text-zinc-500 font-bold">Max Withdrawal</span>
                  <span className="text-xs font-black text-emerald-400 mt-1">💰 {game.maxWithdrawal || "Unlimited"}</span>
                </div>
                <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-3 flex flex-col justify-between min-h-[64px]">
                  <span className="text-[8px] uppercase tracking-wider text-zinc-500 font-bold">Min Withdrawal</span>
                  <span className="text-xs font-black text-amber-400 mt-1">💳 {game.minWithdrawal || "₹100"}</span>
                </div>
              </div>
            </div>

            {/* JOIN MISSION SYSTEM (ONLY FOR TOP 3 APPS / FEATURED GAMES WITH MISSIONS) */}
            {game.isTop3 ? (
              <div className="mt-6 border-t border-white/5 pt-5">
                <div className="rounded-2xl border border-amber-500/30 bg-emerald-950/20 p-5 relative overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.08)]">
                  <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-amber-500/5 blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center gap-2 text-amber-400 mb-3">
                    <Trophy className="h-5 w-5 fill-amber-500/10 animate-bounce" />
                    <h4 className="font-outfit text-sm font-black uppercase tracking-widest">
                      🏆 Premium Cash Mission
                    </h4>
                  </div>

                  <p className="text-[10px] text-zinc-300 leading-relaxed mb-4 uppercase tracking-wider">
                    Complete this premium challenge to earn directly deposited cash into your UPI ID! 
                  </p>

                  {/* Task specifications */}
                  <div className="grid grid-cols-3 gap-2.5 mb-5">
                    <div className="rounded-xl bg-zinc-950/80 border border-white/5 p-3 flex flex-col justify-between">
                      <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold">Reward Payout</span>
                      <span className="text-[11px] font-black text-emerald-400 mt-1">₹{game.taskReward || "150"}</span>
                    </div>
                    <div className="rounded-xl bg-zinc-950/80 border border-white/5 p-3 flex flex-col justify-between">
                      <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold">Required Level</span>
                      <span className="text-[11px] font-black text-amber-400 mt-1">Lvl {game.taskRequiredLevel || "15"}</span>
                    </div>
                    <div className="rounded-xl bg-zinc-950/80 border border-white/5 p-3 flex flex-col justify-between">
                      <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold">Time Limit</span>
                      <span className="text-[11px] font-black text-white mt-1">⏳ {game.taskWaitingTime || "24 hrs"}</span>
                    </div>
                  </div>

                  {/* Errors / Success Alerts */}
                  {errorMsg && (
                    <div className="text-[10px] bg-red-950/60 border border-red-500/30 text-red-400 rounded-xl p-3 font-semibold uppercase mb-4">
                      ⚠️ {errorMsg}
                    </div>
                  )}
                  {successMsg && (
                    <div className="text-[10px] bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 rounded-xl p-3 font-semibold uppercase mb-4">
                      ✅ {successMsg}
                    </div>
                  )}

                  {/* Active Mission State Machine UI */}
                  {isLoadingTask ? (
                    <div className="flex items-center justify-center gap-2 py-4">
                      <RefreshCw className="h-4 w-4 animate-spin text-amber-400" />
                      <span className="text-xs uppercase text-zinc-400 font-bold">Loading Mission Details...</span>
                    </div>
                  ) : !localTask ? (
                    /* STEP 1: Not Joined yet */
                    <form onSubmit={handleJoinMission} className="space-y-3.5 border-t border-white/5 pt-4">
                      <h5 className="text-[10px] font-black uppercase text-amber-400 tracking-wider">Join Mission to Register</h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-3 flex items-center text-zinc-500">
                            <Mail className="h-4 w-4" />
                          </span>
                          <input
                            type="email"
                            required
                            value={userEmail}
                            onChange={(e) => setUserEmail(e.target.value)}
                            placeholder="Enter your Email ID"
                            className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-hidden focus:border-amber-400 font-semibold"
                          />
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-3 flex items-center text-zinc-500">
                            <CreditCard className="h-4 w-4" />
                          </span>
                          <input
                            type="text"
                            required
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="Enter UPI ID for Payout"
                            className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-hidden focus:border-amber-400 font-semibold"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-black py-3 text-xs uppercase tracking-wider cursor-pointer shadow-md hover:scale-[1.01] transition-transform duration-200"
                      >
                        {isSubmitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Trophy className="h-4 w-4" />}
                        <span>Register & Join Mission Now</span>
                      </button>
                    </form>
                  ) : localTask.status === "Joined" ? (
                    /* STEP 2: Registered / Joined, ready to play & upload */
                    <div className="border-t border-white/5 pt-4 space-y-4">
                      <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                        <CheckCircle className="h-4.5 w-4.5" />
                        <span>Registered Successfully! Status: ACTIVE</span>
                      </div>
                      
                      <div className="p-3 bg-zinc-950/50 rounded-xl border border-white/5 text-[11px] text-zinc-300 leading-relaxed uppercase tracking-wide">
                        💡 <strong>Task Instructions:</strong> Click the "Download App" button below to download & install the application. Play & complete <strong>Level {game.taskRequiredLevel || "15"}</strong>, take a screenshot of your achievements, and upload it right here!
                      </div>

                      <form onSubmit={handleProofSubmit} className="space-y-3 pt-2">
                        <h6 className="text-[10px] font-black uppercase text-amber-400 tracking-wider">Upload Screenshot Proof</h6>
                        
                        {!screenshotProof ? (
                          <div className="relative border border-dashed border-white/10 rounded-xl bg-zinc-950/80 p-5 flex flex-col items-center justify-center text-center hover:border-emerald-500/40 transition-colors">
                            <Upload className="h-5 w-5 text-zinc-500 mb-1" />
                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wide">Upload Screenshot Proof showing achieved Level</span>
                            <input
                              type="file"
                              required
                              onChange={handleScreenshotFileChange}
                              accept="image/*"
                              className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 p-2 bg-zinc-950 border border-white/5 rounded-xl">
                            <img src={screenshotProof} alt="proof preview" className="h-10 w-10 object-cover rounded-lg border border-white/10 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-1 uppercase">
                                <CheckCircle className="h-3 w-3" /> Image Selected & Optimized
                              </span>
                              <button
                                type="button"
                                onClick={() => setScreenshotProof("")}
                                className="text-[8px] font-bold text-red-400 hover:text-red-300 uppercase mt-1 block"
                              >
                                Remove Screenshot
                              </button>
                            </div>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-black py-2.5 text-xs uppercase tracking-wider cursor-pointer"
                        >
                          {isSubmitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                          <span>Submit Proof for Admin Review</span>
                        </button>
                      </form>
                    </div>
                  ) : localTask.status === "Pending" ? (
                    /* STEP 3: Submitted, awaiting review */
                    <div className="border-t border-white/5 pt-4 text-center py-2">
                      <div className="h-11 w-11 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto mb-2.5">
                        <RefreshCw className="h-5 w-5 animate-spin" />
                      </div>
                      <h5 className="text-[11px] font-black uppercase text-white tracking-widest">Verification Pending</h5>
                      <p className="text-[9px] text-zinc-400 uppercase tracking-wider mt-1.5 max-w-sm mx-auto">
                        Your achievement screenshot is currently in the verification pipeline. Payout of <strong>₹{game.taskReward || "150"}</strong> will be processed within {game.taskWaitingTime || "24 hours"}.
                      </p>
                    </div>
                  ) : localTask.status === "Approved" ? (
                    /* STEP 4: Approved / Winner */
                    <div className="border-t border-white/5 pt-4 text-center py-2">
                      <div className="h-11 w-11 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-2.5">
                        <Check className="h-6 w-6" />
                      </div>
                      <h5 className="text-[11px] font-black uppercase text-emerald-400 tracking-widest">Mission Approved & Completed!</h5>
                      <p className="text-[9px] text-zinc-300 uppercase tracking-wider mt-1.5 max-w-sm mx-auto">
                        Congratulations! Your verification passed. The reward amount of <strong>₹{game.taskReward || "150"}</strong> has been sent to your registered UPI address.
                      </p>
                    </div>
                  ) : (
                    /* STEP 5: Rejected */
                    <div className="border-t border-white/5 pt-4 text-center py-2">
                      <div className="h-11 w-11 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-2.5">
                        <X className="h-5 w-5" />
                      </div>
                      <h5 className="text-[11px] font-black uppercase text-red-400 tracking-widest">Verification Rejected</h5>
                      <p className="text-[9px] text-zinc-400 uppercase tracking-wider mt-1.5 max-w-sm mx-auto mb-3">
                        Your submitted screenshot did not match the required milestone (Level {game.taskRequiredLevel || "15"}) or was rejected.
                      </p>
                      <button
                        onClick={() => { setLocalTask(null); }}
                        className="px-3.5 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white text-[9px] font-bold uppercase rounded-lg transition-colors cursor-pointer"
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {/* Detailed Description Section */}
            <div className="mt-6 border-t border-white/5 pt-5">
              <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-2.5">
                {t("modal.overview", currentLanguage)}
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed font-normal">
                {game.longDescription}
              </p>
            </div>

            {/* Details page ad slot */}
            {ads && ads.length > 0 && (
              <div className="mt-6 border-t border-white/5 pt-5">
                <AdRenderer ads={ads} position="Details Page" className="min-h-16" />
              </div>
            )}

            {/* Changelog & Version Stats */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-5">
              <div>
                <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-2">
                  {t("modal.version_parameters", currentLanguage)}
                </h4>
                <div className="rounded-xl bg-zinc-900/40 p-3.5 border border-white/5 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">{t("modal.current_version", currentLanguage)}:</span>
                    <span className="text-zinc-200 font-bold">{game.version || "v1.2"}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">{t("modal.file_size", currentLanguage)}:</span>
                    <span className="text-zinc-200 font-bold">{game.apkSize || "28 MB"}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">{t("modal.release_date", currentLanguage)}:</span>
                    <span className="text-zinc-200 font-bold">{game.releaseDate || "2026-06-30"}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-2">
                  {t("modal.changelog", currentLanguage)}
                </h4>
                <div className="rounded-xl bg-zinc-900/40 p-3.5 border border-white/5 text-xs text-zinc-300 leading-relaxed min-h-[82px] flex items-center">
                  <p className="italic">"{game.changelog || "Premium visual and performance audit checks applied. Fully tested offline and online."}"</p>
                </div>
              </div>
            </div>

            {/* Features list */}
            {game.features && game.features.length > 0 && (
              <div className="mt-6 border-t border-white/5 pt-5">
                <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-3">
                  {t("modal.highlights", currentLanguage)}
                </h4>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {game.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-snug">
                      <Check className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Referral / Play instructions box */}
            <div className="mt-6 rounded-2xl border border-white/5 bg-zinc-900/40 p-4.5">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <AlertCircle className="h-4.5 w-4.5" />
                <span className="text-xs font-bold uppercase tracking-wider">{t("modal.how_to_secure", currentLanguage)}</span>
              </div>
              <ol className="list-decimal list-inside text-xs text-zinc-400 space-y-1.5 leading-relaxed pl-1">
                <li>{t("modal.step1", currentLanguage)}</li>
                {globalReferralCode && (
                  <li>
                    {t("modal.step2", currentLanguage)} <strong className="text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{globalReferralCode}</strong>.
                  </li>
                )}
                <li>{t("modal.step3", currentLanguage)}</li>
              </ol>
            </div>

            {/* Action buttons (Copy links, stores links) */}
            <div className="mt-6 flex flex-col gap-4 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
              
              {/* Copy referral box */}
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-0.5">
                  {t("modal.verified_referral_link", currentLanguage)}
                </span>
                <div className="flex items-center gap-1 bg-zinc-950 border border-white/5 rounded-full overflow-hidden p-1.5">
                  <input
                    type="text"
                    readOnly
                    value={finalReferralUrl}
                    className="flex-1 bg-transparent px-3 text-xs text-zinc-300 outline-hidden select-all overflow-hidden text-ellipsis font-mono"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-850 text-white font-bold px-4 py-2 text-xs rounded-full border border-zinc-800 transition-colors cursor-pointer select-none"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-amber-400" />
                        <span className="text-amber-400 text-[10px]">{t("btn.copied", currentLanguage)}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-[10px]">{t("btn.copy_link", currentLanguage)}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Platform & Store badging */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleDownloadClick}
                className="flex-1 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black px-5 py-3 text-xs font-black uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                <Download className="h-4.5 w-4.5" />
                <span>Download App</span>
              </button>
              
              {game.webPlayUrl && (
                <a
                  href={game.webPlayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-emerald-500/10 bg-emerald-950/10 hover:bg-emerald-950/30 text-emerald-400 px-5 py-3 text-xs font-black uppercase tracking-wider transition-colors"
                >
                  <Globe className="h-4 w-4" />
                  <span>{t("btn.direct_web_link", currentLanguage)}</span>
                </a>
              )}
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
