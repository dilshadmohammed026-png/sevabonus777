import React from "react";
import { Mail, Shield, Crown, HelpCircle } from "lucide-react";
import { WebsiteSettings } from "../types";
import { t } from "../lib/i18n";

interface FooterProps {
  settings: WebsiteSettings;
  currentLanguage: string;
}

export const Footer: React.FC<FooterProps> = ({ settings, currentLanguage }) => {
  return (
    <footer className="mt-12 border-t border-emerald-500/10 bg-dark-black/95 text-zinc-400 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          
          {/* About Section */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-amber-400 shadow-md">
                <Crown className="h-5 w-5 fill-amber-400/20" />
              </div>
              <span className="font-outfit font-black text-white tracking-widest text-md uppercase">
                {settings.siteName || "SEVA BONUS 777"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal uppercase tracking-wider font-outfit">
              {settings.siteDescription || "India's premium aggregated directory and direct client portal for the best verified Rummy, Slots, Casino, and Fantasy application downloads."}
            </p>
          </div>

          {/* Social Channels / Support Grid */}
          <div>
            <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-4">
              {t("footer.help", currentLanguage)}
            </h4>
            <ul className="space-y-3 text-xs font-semibold">
              {settings.supportEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4.5 w-4.5 text-amber-400" />
                  <a href={`mailto:${settings.supportEmail}`} className="text-zinc-300 hover:text-amber-400 transition-colors">
                    {settings.supportEmail}
                  </a>
                </li>
              )}
              {settings.supportTelegramUrl && (
                <li className="flex items-center gap-2.5">
                  <svg className="h-4.5 w-4.5 fill-amber-400" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.41 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.53-1.39.51-.46-.01-1.34-.26-2-.48-.8-.27-1.44-.42-1.39-.89.03-.25.38-.51 1.05-.78 4.12-1.79 6.87-2.98 8.24-3.55 3.93-1.63 4.75-1.92 5.29-1.93.12 0 .38.03.55.17.14.12.18.28.2.45-.02.07-.02.14-.03.22z"/>
                  </svg>
                  <a href={settings.supportTelegramUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-300 hover:text-amber-400 transition-colors uppercase tracking-widest text-[11px] font-bold">
                    {t("title.join_telegram", currentLanguage)}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Secure / Responsible Play Section */}
          <div className="flex flex-col gap-2">
            <h4 className="font-outfit text-xs font-black text-amber-400 uppercase tracking-widest mb-2">
              {t("footer.security", currentLanguage)}
            </h4>
            <p className="text-[10px] text-zinc-500 leading-relaxed font-normal uppercase tracking-wider font-outfit">
              {t("footer.security_desc", currentLanguage)}
            </p>
            {settings.globalReferralCode && (
              <p className="text-[11px] text-amber-400 font-bold uppercase tracking-widest mt-2">
                {t("footer.referral", currentLanguage)}{" "}
                <strong className="font-mono bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded ml-1 text-white">
                  {settings.globalReferralCode}
                </strong>
              </p>
            )}
          </div>
        </div>

        {/* Separator / Copyrights */}
        <div className="mt-8 border-t border-white/5 pt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-xs text-zinc-500 font-sans text-center sm:text-left">
            {settings.customFooterText || `© ${new Date().getFullYear()} ${t("footer.copyright", currentLanguage)}`}
          </span>
          <div className="flex items-center gap-2 text-xs text-zinc-600 font-bold uppercase tracking-widest">
            <Shield className="h-4.5 w-4.5 text-emerald-500" />
            <span>{t("footer.ssl", currentLanguage)}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
