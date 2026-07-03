import React, { useState } from "react";
import { Star, Info, Download, Share2, Check, ShieldCheck, Zap, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { GameApp } from "../types";
import { incrementClick, logAnalyticEvent } from "../dbService";
import { t } from "../lib/i18n";

interface AppCardProps {
  game: GameApp;
  onOpenDetails: (game: GameApp) => void;
  globalReferralCode?: string;
  onTrackAction?: () => void;
  currentLanguage: string;
}

export const AppCard: React.FC<AppCardProps> = ({
  game,
  onOpenDetails,
  globalReferralCode,
  onTrackAction,
  currentLanguage
}) => {
  const [copied, setCopied] = useState(false);

  // rating stars
  const ratingStars = Array.from({ length: 5 }, (_, i) => {
    const starVal = i + 1;
    return (
      <Star
        key={i}
        className={`h-3 w-3 ${
          starVal <= Math.round(game.rating || 4.8)
            ? "fill-amber-400 text-amber-400"
            : "text-zinc-700"
        }`}
      />
    );
  });

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await incrementClick(game.id, game.isAPK ? "apk" : "referral");
      if (onTrackAction) onTrackAction();
    } catch (err) {
      console.warn("Analytics tracking skipped:", err);
    }

    let finalUrl = game.isAPK ? game.apkUrl : game.referralUrl;
    if (globalReferralCode && finalUrl && !game.isAPK) {
      const glue = finalUrl.includes("?") ? "&" : "?";
      finalUrl = `${finalUrl}${glue}code=${globalReferralCode}`;
    }

    window.open(finalUrl, "_blank", "noopener,noreferrer");
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}?app=${game.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
    try {
      logAnalyticEvent({ type: "share", appId: game.id, appName: game.name, category: game.category });
    } catch (err) {
      console.warn("Analytics log failed:", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/15 bg-emerald-950/30 p-5 shadow-2xl backdrop-blur-md hover:border-emerald-500/40 hover:shadow-[0_12px_45px_rgba(16,185,129,0.12)] transition-all"
    >
      <div>
        {/* Badges row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3 mb-4">
          <div className="flex flex-wrap gap-1.5">
            {game.isVerified && (
              <span className="flex items-center gap-1 rounded bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 text-[8px] font-black text-emerald-400 uppercase tracking-wider">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                <span>Verified</span>
              </span>
            )}
            {game.isTop3 && (
              <span className="flex items-center gap-1 rounded bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 text-[8px] font-black text-amber-400 uppercase tracking-wider">
                <Sparkles className="h-3 w-3 text-amber-400" />
                <span>Premium Mission</span>
              </span>
            )}
            {game.isTrending && (
              <span className="flex items-center gap-1 rounded bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 text-[8px] font-black text-indigo-400 uppercase tracking-wider">
                <Zap className="h-3 w-3 text-indigo-400" />
                <span>Trending</span>
              </span>
            )}
          </div>
          <span className="text-[8px] font-black text-amber-400 uppercase bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-lg">
            {t(`nav.${game.category.toLowerCase().replace(/\s+/g, "")}`, currentLanguage) || game.category}
          </span>
        </div>

        {/* Logo and title info */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xs" />
            <img
              src={game.iconUrl}
              alt={game.name}
              className="relative h-15 w-15 rounded-2xl object-cover border border-white/10 shadow-md bg-zinc-900"
              loading="lazy"
            />
          </div>
          
          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="font-outfit text-md font-black text-white tracking-wide leading-tight group-hover:text-amber-400 transition-colors line-clamp-1 uppercase">
              {game.name}
            </h3>
            
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {game.rating && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[9px] font-black text-amber-400 uppercase tracking-wider">
                  <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                  <span>{game.rating}</span>
                </span>
              )}
              <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-widest bg-white/5 border border-white/5 px-2 py-0.5 rounded-lg">
                {game.downloadsCount >= 1000 
                  ? `${(game.downloadsCount / 1000).toFixed(1)}k` 
                  : game.downloadsCount || 450}{" "}
                dl
              </span>
            </div>
          </div>
        </div>

        {/* Short Description */}
        <p className="mt-4 text-xs text-zinc-300 font-normal leading-relaxed line-clamp-2 uppercase tracking-wide">
          {game.shortDescription}
        </p>

        {/* Attractive Bonus & Min Withdrawal Badges */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 rounded-xl bg-amber-950/20 border border-amber-500/10 p-2 text-xs font-bold text-amber-400">
            <span className="text-md">🎁</span>
            <div className="flex flex-col min-w-0">
              <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold block truncate">Bonus</span>
              <span className="text-[10px] font-black tracking-wide text-white truncate">
                {game.bonusAmount || game.signupBonus || "₹51"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-950/20 border border-emerald-500/10 p-2 text-xs font-bold text-emerald-400">
            <span className="text-md">💳</span>
            <div className="flex flex-col min-w-0">
              <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold block truncate">Min Withdraw</span>
              <span className="text-[10px] font-black tracking-wide text-white truncate">
                {game.minWithdrawal || "₹100"}
              </span>
            </div>
          </div>
        </div>

        {/* Version metadata */}
        <div className="mt-3.5 flex items-center justify-between border-t border-white/5 pt-2 text-[10px] tracking-wider uppercase font-extrabold text-zinc-500">
          <span>
            {t("card.version", currentLanguage)}: <span className="text-zinc-300 font-bold ml-1">{game.version || "v1.2"}</span>
          </span>
          {game.isTop3 && (
            <span className="text-[9px] font-black text-amber-400 uppercase tracking-wider">
              ⭐ Premium Mission
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-5 flex items-center gap-2">
        {/* Play/Download core button */}
        <button
          onClick={handleDownloadClick}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black py-2.5 text-[10px] uppercase tracking-widest shadow-md transition-all cursor-pointer truncate"
        >
          <Download className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
          <span>Download</span>
        </button>

        {/* Details button modal trigger */}
        <button
          onClick={() => {
            onOpenDetails(game);
            try {
              logAnalyticEvent({ type: "view", appId: game.id, appName: game.name, category: game.category });
            } catch (err) {
              console.warn("Analytics log failed:", err);
            }
          }}
          className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-emerald-500/20 bg-emerald-950/10 hover:bg-emerald-950/40 text-emerald-400 hover:text-emerald-300 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer text-center"
        >
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>Details</span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShareClick}
          className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            copied 
              ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400" 
              : "border-emerald-500/10 bg-emerald-950/10 hover:bg-emerald-950/40 text-emerald-400 hover:text-emerald-300"
          }`}
          title={copied ? "Copied" : "Share"}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    </motion.div>
  );
};
