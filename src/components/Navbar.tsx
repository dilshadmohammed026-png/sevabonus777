import React, { useState } from "react";
import { 
  Gamepad2, Settings, Sparkles, MessageCircle, 
  Search, Globe, Moon, Sun, User, LogOut, ChevronDown, Trophy, BookOpen, Crown 
} from "lucide-react";
import { WebsiteSettings, FeatureToggles } from "../types";
import { t } from "../lib/i18n";

interface NavbarProps {
  settings: WebsiteSettings;
  featureToggles: FeatureToggles;
  onOpenAdmin: () => void;
  isAdminLoggedIn: boolean;
  onLogoutAdmin: () => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  currentLanguage: string;
  onChangeLanguage: (langCode: string) => void;
  onScrollToWinners?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  featureToggles,
  onOpenAdmin,
  isAdminLoggedIn,
  onLogoutAdmin,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  currentLanguage,
  onChangeLanguage,
  onScrollToWinners
}) => {
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [lastTap, setLastTap] = useState(0);
  const [logoClicks, setLogoClicks] = useState(0);

  const handleLogoClick = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    const now = Date.now();
    let nextClicks = 1;
    if (now - lastTap < 1500) {
      nextClicks = logoClicks + 1;
    }
    setLastTap(now);
    setLogoClicks(nextClicks);

    if (nextClicks === 10) {
      setLogoClicks(0);
      onOpenAdmin();
    }
  };

  const LANGUAGES = [
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "bn", name: "Bengali", flag: "🇮🇳" },
    { code: "te", name: "Telugu", flag: "🇮🇳" },
    { code: "ta", name: "Tamil", flag: "🇮🇳" }
  ];

  const activeLang = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];

  const NAV_ITEMS = [
    { id: "All", label: t("nav.home", currentLanguage), isCategory: true },
    { id: "Rummy", label: t("nav.rummy", currentLanguage), isCategory: true },
    { id: "Casino", label: t("nav.casino", currentLanguage), isCategory: true },
    { id: "Slots", label: t("nav.slots", currentLanguage), isCategory: true },
    { id: "Teen Patti", label: t("nav.teenpatti", currentLanguage), isCategory: true },
    { id: "Fantasy", label: t("nav.fantasy", currentLanguage), isCategory: true },
    { id: "Color Prediction", label: t("nav.colorprediction", currentLanguage), isCategory: true },
    { id: "VIP", label: t("nav.vipapps", currentLanguage), isCategory: true },
    { id: "APK", label: t("nav.apk", currentLanguage), isCategory: true },
    { id: "blog", label: t("nav.blog", currentLanguage), isBlogTrigger: true },
    { id: "winners", label: t("nav.winners", currentLanguage), isWinnersTrigger: true }
  ];

  return (
    <header className="sticky top-0 z-45 w-full border-b border-emerald-500/15 bg-dark-black/95 backdrop-blur-md">
      
      {/* 1. Dynamic Announcement Banner */}
      {settings.showAnnouncement && settings.announcement && (
        <div className="w-full bg-gradient-to-r from-emerald-900 via-emerald-800 to-zinc-950 border-b border-emerald-500/20 py-1.5 px-4 text-center text-xs font-bold text-white tracking-wide select-none">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-outfit uppercase tracking-wider text-[11px] text-amber-400">{settings.announcement}</span>
          </div>
        </div>
      )}

      {/* 2. Primary Header bar with perfect height and alignment */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4 py-3">
        
        {/* Brand Logo System (Logo is 30% larger, with high quality, no stretching and beautiful spacing) */}
        <div className="flex items-center gap-4 shrink-0 cursor-pointer select-none" onClick={handleLogoClick}>
          <div className="relative">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 opacity-75 blur-xs animate-pulse"></div>
            <div className="relative flex h-18 w-18 items-center justify-center rounded-2xl bg-zinc-950 border border-emerald-500/40 text-amber-400 shadow-xl shadow-emerald-500/10 overflow-hidden">
              {settings?.siteLogo ? (
                <img 
                  src={settings.siteLogo} 
                  alt="Logo" 
                  className="h-full w-full object-contain p-1"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Crown className="h-10 w-10 fill-amber-400 text-amber-400" />
              )}
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-outfit text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-white to-amber-400 text-glow-amber">
              {settings.siteName || "SEVA BONUS 777"}
            </span>
            <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest leading-none flex items-center gap-1 mt-1">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
              {t("nav.secure_portal", currentLanguage)}
            </span>
          </div>
        </div>

        {/* Live Search input in Header */}
        {featureToggles.search && (
          <div className="relative hidden md:block max-w-md w-full mx-4">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-400/80" />
            <input
              type="text"
              placeholder={t("nav.search_placeholder", currentLanguage)}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-emerald-500/20 bg-zinc-900/90 pl-11 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-hidden focus:ring-1 focus:ring-amber-500 shadow-inner"
            />
          </div>
        )}

        {/* Right Navigation & Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Support Channel */}
          {settings.supportTelegramUrl && (
            <a 
              href={settings.supportTelegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center gap-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/35 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300 hover:text-white transition-all shadow-md hover:scale-103"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{t("nav.telegram_support", currentLanguage)}</span>
            </a>
          )}

          {/* Language Switch Dropdown */}
          {featureToggles.languageSwitch && (
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 rounded-full bg-zinc-900 border border-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white hover:border-zinc-700 transition-all cursor-pointer select-none"
              >
                <Globe className="h-3.5 w-3.5 text-amber-400" />
                <span>{activeLang.flag}</span>
                <span className="hidden sm:inline text-[11px] font-outfit font-black uppercase tracking-widest">{activeLang.name}</span>
                <ChevronDown className={`h-3 w-3 text-zinc-400 transition-transform ${isLangDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {isLangDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsLangDropdownOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-40 rounded-2xl border border-emerald-500/25 bg-zinc-950 p-1.5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          onChangeLanguage(lang.code);
                          setIsLangDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                          currentLanguage === lang.code 
                            ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md shadow-amber-500/10" 
                            : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="text-sm">{lang.flag}</span>
                          <span className="text-[11px] uppercase tracking-widest">{lang.name}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-amber-400 hover:text-white hover:border-zinc-700 transition-all cursor-pointer"
            title="Toggle Dark Theme"
          >
            {isDark ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
          </button>

          {/* Admin Dashboard Actions */}
          {isAdminLoggedIn && (
            <>
              <button
                onClick={onOpenAdmin}
                className="flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-black tracking-widest uppercase transition-all duration-300 cursor-pointer bg-gradient-to-r from-amber-500 to-yellow-500 text-black border-amber-400 shadow-lg shadow-amber-500/10"
              >
                <Settings className="h-3.5 w-3.5 animate-spin" />
                <span className="text-[10px]">{t("nav.dashboard", currentLanguage)}</span>
              </button>

              <button
                onClick={onLogoutAdmin}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-red-950/20 border border-red-500/30 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition-all cursor-pointer"
                title={t("nav.logout", currentLanguage)}
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </>
          )}

        </div>
      </div>

      {/* 3. Sub-navigation Categories Rail */}
      <div className="border-t border-zinc-900 bg-[#02180e]/50 py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-amber-500/20 scrollbar-track-transparent">
            {NAV_ITEMS.map((item) => {
              const isSelected = 
                (item.isCategory && selectedCategory === item.id) ||
                (item.isBlogTrigger && selectedCategory === "blog") ||
                (item.isWinnersTrigger && selectedCategory === "winners");

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.isWinnersTrigger) {
                      if (onScrollToWinners) {
                        onScrollToWinners();
                      } else {
                        setSelectedCategory("All");
                      }
                    } else if (item.isBlogTrigger) {
                      setSelectedCategory("blog");
                    } else if (item.isCategory) {
                      setSelectedCategory(item.id);
                    }
                  }}
                  className={`cursor-pointer rounded-xl px-4.5 py-2 text-[11px] font-black tracking-widest transition-all duration-300 whitespace-nowrap uppercase border ${
                    isSelected
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black border-amber-400 font-extrabold shadow-md shadow-amber-500/10 scale-[1.01]"
                      : "bg-zinc-900/40 text-zinc-400 border-zinc-800/60 hover:text-white hover:border-emerald-500/40 hover:text-amber-400 hover:bg-zinc-900/80 hover:scale-[1.01]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

    </header>
  );
};
