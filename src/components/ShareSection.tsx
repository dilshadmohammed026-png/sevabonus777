import React, { useState } from "react";
import { 
  Send, Share2, Copy, Check, MessageCircle, 
  Facebook, Twitter, ExternalLink, Sparkles 
} from "lucide-react";
import { motion } from "motion/react";
import { t } from "../lib/i18n";

interface ShareSectionProps {
  currentLanguage: string;
  supportTelegramUrl?: string;
  siteName?: string;
}

export const ShareSection: React.FC<ShareSectionProps> = ({
  currentLanguage,
  supportTelegramUrl,
  siteName = "SEVA BONUS 777"
}) => {
  const [copied, setCopied] = useState(false);

  // Generate share parameters
  const shareUrl = window.location.origin;
  const shareText = `Explore ${siteName} - India's premium portal for verified Rummy, Slots, and direct client downloads with double sign-up welcome bonuses! 🏆📱`;

  // Sharing links
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + shareUrl)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: siteName,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.warn("Native share canceled or failed:", err);
      }
    } else {
      handleCopyLink();
    }
  };

  const SOCIAL_SHARES = [
    {
      name: "WhatsApp",
      url: whatsappUrl,
      color: "bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-black border-[#25D366]/30 hover:shadow-[0_0_15px_rgba(37,211,102,0.4)]",
      icon: <MessageCircle className="h-5 w-5 fill-current" />,
    },
    {
      name: "Telegram",
      url: telegramUrl,
      color: "bg-[#0088cc]/10 text-[#0088cc] hover:bg-[#0088cc] hover:text-white border-[#0088cc]/30 hover:shadow-[0_0_15px_rgba(0,136,204,0.4)]",
      icon: <Send className="h-5 w-5 fill-current pl-0.5" />,
    },
    {
      name: "Facebook",
      url: facebookUrl,
      color: "bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white border-[#1877F2]/30 hover:shadow-[0_0_15px_rgba(24,119,242,0.4)]",
      icon: <Facebook className="h-5 w-5 fill-current" />,
    },
    {
      name: "X (Twitter)",
      url: twitterUrl,
      color: "bg-white/5 text-white hover:bg-white hover:text-black border-white/10 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)]",
      icon: <Twitter className="h-5 w-5 fill-current" />,
    },
  ];

  return (
    <div className="rounded-3xl border border-emerald-500/10 bg-linear-to-b from-emerald-950/20 to-dark-black p-6 shadow-2xl relative overflow-hidden">
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-emerald-500/5 blur-2xl" />

      {/* Decorative stars / sparks */}
      <div className="absolute top-3 right-3 text-amber-500/30">
        <Sparkles className="h-4 w-4 animate-pulse" />
      </div>

      <div className="text-center">
        {/* Section title */}
        <h5 className="text-xs font-black uppercase tracking-widest text-amber-400 text-glow-amber">
          {t("share.section_title", currentLanguage)}
        </h5>
        
        {/* Description */}
        <p className="text-[10px] text-zinc-400 mt-2 leading-relaxed uppercase tracking-wider font-medium">
          {t("share.section_desc", currentLanguage)}
        </p>

        {/* 1. Join Telegram Button (Primary Call to Action) */}
        {supportTelegramUrl && (
          <div className="mt-4">
            <motion.a
              href={supportTelegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 px-5 py-3 text-xs font-extrabold uppercase tracking-widest text-black shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <Send className="h-4 w-4 text-black fill-black/10 animate-bounce" />
              <span>{t("title.join_telegram", currentLanguage)}</span>
            </motion.a>
          </div>
        )}

        {/* 2. Premium Circle Social Share Icons */}
        <div className="mt-5 pt-4 border-t border-white/5">
          <div className="flex items-center justify-center gap-3">
            {SOCIAL_SHARES.map((soc) => (
              <motion.a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                title={soc.name}
                whileHover={{ scale: 1.15, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 cursor-pointer ${soc.color}`}
              >
                {soc.icon}
              </motion.a>
            ))}

            {/* Mobile Native Share Button */}
            <motion.button
              onClick={handleNativeShare}
              title={t("share.native", currentLanguage)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-amber-400 hover:bg-emerald-500 hover:text-white hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all duration-300 cursor-pointer"
            >
              <Share2 className="h-4.5 w-4.5" />
            </motion.button>
          </div>
        </div>

        {/* 3. Integrated Copy Link widget */}
        <div className="mt-5">
          <div className="flex items-center gap-1.5 bg-dark-black/60 border border-white/5 rounded-full p-1">
            <input
              type="text"
              readOnly
              value={shareUrl}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="flex-1 bg-transparent pl-3 pr-1 text-[11px] text-zinc-400 font-mono outline-hidden overflow-hidden text-ellipsis whitespace-nowrap"
            />
            
            <motion.button
              onClick={handleCopyLink}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                copied 
                  ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-400" 
                  : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white"
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>{t("btn.copied", currentLanguage)}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>{t("btn.copy_link", currentLanguage)}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

      </div>
    </div>
  );
};
