import React, { useState, useEffect, useRef } from "react";
import { 
  getGames, saveGame, deleteGame, 
  getBanners, saveBanner, deleteBanner, 
  getSettings, saveSettings,
  getAdvertisements, saveAdvertisement, deleteAdvertisement,
  getFeatureToggles, saveFeatureToggles,
  getWinners, saveWinner, deleteWinner,
  getAdminLogs, saveAdminLog,
  getSuperAdmin, saveSuperAdmin,
  getScreenshotTasks, saveScreenshotTask, deleteScreenshotTask,
  incrementClick
} from "./dbService";
import { 
  GameApp, PromoBanner, WebsiteSettings, 
  Advertisement, FeatureToggles, AdminLog, WinnerItem, SuperAdminAccount,
  ScreenshotTask
} from "./types";
import { Navbar } from "./components/Navbar";
import { BannerCarousel } from "./components/BannerCarousel";
import { AppCard } from "./components/AppCard";
import { AppDetailsModal } from "./components/AppDetailsModal";
import { AdminPanel } from "./components/AdminPanel";
import { SecureLoginModal } from "./components/SecureLoginModal";
import { Footer } from "./components/Footer";
import { AdRenderer } from "./components/AdRenderer";
import { t, getAutoDetectedLanguage } from "./lib/i18n";
import { safeLocalStorage, safeSessionStorage } from "./lib/safeStorage";
import { ShareSection } from "./components/ShareSection";
import { 
  Search, SlidersHorizontal, AlertTriangle, ShieldCheck, 
  Sparkles, RefreshCw, Key, ShieldAlert, Trophy, Flame, HelpCircle, 
  MessageCircle, Copy, Check, BookOpen, Crown, ChevronRight, Volume2, X,
  Smartphone, Truck, Star, Download, Info, Share2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // App primary states
  const [games, setGames] = useState<GameApp[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [featureToggles, setFeatureToggles] = useState<FeatureToggles | null>(null);
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [winners, setWinners] = useState<WinnerItem[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [superAdmin, setSuperAdmin] = useState<SuperAdminAccount | null>(null);
  const [screenshotTasks, setScreenshotTasks] = useState<ScreenshotTask[]>([]);
  const [copiedGameId, setCopiedGameId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Active sub-views
  const [selectedGame, setSelectedGame] = useState<GameApp | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isSecureLoginModalOpen, setIsSecureLoginModalOpen] = useState(false);
  
  // Auth state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return safeLocalStorage.getItem("sevabonus777_admin_logged") === "true";
  });

  // Filter & UI states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Rating"); // "Rating" | "Downloads" | "Newest"
  const [currentLanguage, setCurrentLanguage] = useState(() => getAutoDetectedLanguage());

  const handleLanguageChange = (lang: string) => {
    setCurrentLanguage(lang);
    safeLocalStorage.setItem("sevabonus777_lang", lang);
  };

  // Interstitial ad trigger (Pop up once per session)
  const [showPopupAd, setShowPopupAd] = useState(false);
  const [showStickyAd, setShowStickyAd] = useState(true);

  // Ref for scrolling to sections
  const winnersRef = useRef<HTMLDivElement>(null);

  // Hydrate everything on mount
  const loadPlatformData = async () => {
    try {
      setLoading(true);
      const fetchedGames = await getGames();
      const fetchedBanners = await getBanners();
      const fetchedSettings = await getSettings();
      const fetchedToggles = await getFeatureToggles();
      const fetchedAds = await getAdvertisements();
      const fetchedWinners = await getWinners();
      const fetchedLogs = await getAdminLogs();
      const fetchedSuperAdmin = await getSuperAdmin();
      const fetchedScreenshotTasks = await getScreenshotTasks();

      setGames(fetchedGames);
      setBanners(fetchedBanners);
      setSettings(fetchedSettings);
      setFeatureToggles(fetchedToggles);
      setAds(fetchedAds);
      setWinners(fetchedWinners);
      setLogs(fetchedLogs);
      setSuperAdmin(fetchedSuperAdmin);
      setScreenshotTasks(fetchedScreenshotTasks);

      // Check if there is an active Popup advertisement
      const activePopupAd = fetchedAds.find(ad => (ad.placement === "Popup" || ad.position === "Popup") && ad.isActive);
      if (activePopupAd) {
        // Trigger popup ad display once
        const hasSeenPopup = safeSessionStorage.getItem("sevabonus777_seen_popup");
        if (!hasSeenPopup) {
          setShowPopupAd(true);
        }
      }
    } catch (e) {
      console.error("Critical failure during SEVA BONUS 777 synchronization:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlatformData();

    // Session Security Checker (2 Hours inactivity lock)
    const checkSession = () => {
      const logged = safeLocalStorage.getItem("sevabonus777_admin_logged") === "true";
      const remember = safeLocalStorage.getItem("sevabonus777_admin_remember") === "true";
      const loginTime = safeLocalStorage.getItem("sevabonus777_admin_login_time");
      
      if (logged && !remember && loginTime) {
        const elapsed = Date.now() - Number(loginTime);
        const TWO_HOURS = 2 * 60 * 60 * 1000;
        if (elapsed > TWO_HOURS) {
          handleLogoutAdmin();
          alert("Session expired due to inactivity. Please login again.");
        }
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    const handleRouteDetection = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      
      if (path === "/admin" || path === "/admin/" || hash === "#admin" || hash === "#/admin") {
        window.history.replaceState(null, "", "/");
        if (!isAdminLoggedIn) {
          setIsSecureLoginModalOpen(true);
        } else {
          setIsAdminPanelOpen(true);
        }
      }
    };
    
    handleRouteDetection();
    window.addEventListener("popstate", handleRouteDetection);
    window.addEventListener("hashchange", handleRouteDetection);
    
    return () => {
      window.removeEventListener("popstate", handleRouteDetection);
      window.removeEventListener("hashchange", handleRouteDetection);
    };
  }, [isAdminLoggedIn]);

  // First setup trigger
  const handleRegisterSuperAdmin = async (newAdmin: SuperAdminAccount) => {
    await saveSuperAdmin(newAdmin);
    setSuperAdmin(newAdmin);
    setIsAdminLoggedIn(true);
    setIsAdminPanelOpen(true);
    safeLocalStorage.setItem("sevabonus777_admin_logged", "true");
    safeLocalStorage.setItem("sevabonus777_admin_email", newAdmin.email);
    safeLocalStorage.setItem("sevabonus777_admin_name", newAdmin.adminName || "Super Admin");
    safeLocalStorage.setItem("sevabonus777_admin_role", "Super Admin");
    safeLocalStorage.setItem("sevabonus777_admin_login_time", Date.now().toString());
  };

  // Login handler
  const handleLoginAdmin = async (email: string, pass: string, remember: boolean = true): Promise<boolean> => {
    if (superAdmin && superAdmin.isRegistered) {
      if (superAdmin.email.trim() === email.trim() && superAdmin.password === pass) {
        setIsAdminLoggedIn(true);
        setIsAdminPanelOpen(true);
        safeLocalStorage.setItem("sevabonus777_admin_logged", "true");
        safeLocalStorage.setItem("sevabonus777_admin_email", email.trim());
        safeLocalStorage.setItem("sevabonus777_admin_name", superAdmin.adminName || "Super Admin");
        safeLocalStorage.setItem("sevabonus777_admin_role", "Super Admin");
        safeLocalStorage.setItem("sevabonus777_admin_login_time", Date.now().toString());
        if (remember) {
          safeLocalStorage.setItem("sevabonus777_admin_remember", "true");
        } else {
          safeLocalStorage.removeItem("sevabonus777_admin_remember");
        }
        return true;
      }

      // Check additional admins list (Multi-Admin & Admin Roles Support)
      if (superAdmin.admins && Array.isArray(superAdmin.admins)) {
        const found = superAdmin.admins.find(adm => adm.email.trim() === email.trim() && adm.passwordHash === pass);
        if (found) {
          setIsAdminLoggedIn(true);
          setIsAdminPanelOpen(true);
          safeLocalStorage.setItem("sevabonus777_admin_logged", "true");
          safeLocalStorage.setItem("sevabonus777_admin_email", found.email.trim());
          safeLocalStorage.setItem("sevabonus777_admin_name", found.name);
          safeLocalStorage.setItem("sevabonus777_admin_role", found.role);
          safeLocalStorage.setItem("sevabonus777_admin_login_time", Date.now().toString());
          if (remember) {
            safeLocalStorage.setItem("sevabonus777_admin_remember", "true");
          } else {
            safeLocalStorage.removeItem("sevabonus777_admin_remember");
          }
          return true;
        }
      }
    }
    return false;
  };

  const handleLogoutAdmin = () => {
    setIsAdminLoggedIn(false);
    safeLocalStorage.removeItem("sevabonus777_admin_logged");
    safeLocalStorage.removeItem("sevabonus777_admin_email");
    safeLocalStorage.removeItem("sevabonus777_admin_name");
    safeLocalStorage.removeItem("sevabonus777_admin_role");
    safeLocalStorage.removeItem("sevabonus777_admin_login_time");
    safeLocalStorage.removeItem("sevabonus777_admin_remember");
    setIsAdminPanelOpen(false);
  };

  // Central log emitter
  const handleAddLog = async (action: string, details: string) => {
    const newLog: AdminLog = {
      id: "log_" + Date.now(),
      adminEmail: superAdmin?.email || "admin@sevabonus777.com",
      action,
      details,
      operator: superAdmin?.username || "SuperAdmin",
      timestamp: new Date().toISOString()
    };
    await saveAdminLog(newLog);
    const updated = await getAdminLogs();
    setLogs(updated);
  };

  // --- Core CMS callback wrappers ---
  const handleSaveGame = async (game: GameApp) => {
    await saveGame(game);
    const updated = await getGames();
    setGames(updated);
  };

  const handleDeleteGame = async (id: string) => {
    await deleteGame(id);
    const updated = await getGames();
    setGames(updated);
    if (selectedGame?.id === id) {
      setSelectedGame(null);
    }
  };

  const handleSaveBanner = async (banner: PromoBanner) => {
    await saveBanner(banner);
    const updated = await getBanners();
    setBanners(updated);
  };

  const handleDeleteBanner = async (id: string) => {
    await deleteBanner(id);
    const updated = await getBanners();
    setBanners(updated);
  };

  const handleSaveSettings = async (newSettings: WebsiteSettings) => {
    await saveSettings(newSettings);
    setSettings(newSettings);
  };

  const handleSaveFeatureToggles = async (newToggles: FeatureToggles) => {
    await saveFeatureToggles(newToggles);
    setFeatureToggles(newToggles);
  };

  const handleSaveAdvertisement = async (ad: Advertisement) => {
    await saveAdvertisement(ad);
    const updated = await getAdvertisements();
    setAds(updated);
  };

  const handleDeleteAdvertisement = async (id: string) => {
    await deleteAdvertisement(id);
    const updated = await getAdvertisements();
    setAds(updated);
  };

  const handleSaveWinner = async (winner: WinnerItem) => {
    await saveWinner(winner);
    const updated = await getWinners();
    setWinners(updated);
  };

  const handleDeleteWinner = async (id: string) => {
    await deleteWinner(id);
    const updated = await getWinners();
    setWinners(updated);
  };

  const handleSaveScreenshotTask = async (task: ScreenshotTask) => {
    await saveScreenshotTask(task);
    const updated = await getScreenshotTasks();
    setScreenshotTasks(updated);
  };

  const handleDeleteScreenshotTask = async (id: string) => {
    await deleteScreenshotTask(id);
    const updated = await getScreenshotTasks();
    setScreenshotTasks(updated);
  };

  // Open Game Modal from banner clicks
  const handleOpenGameById = (gameId: string) => {
    const found = games.find(g => g.id === gameId);
    if (found) {
      setSelectedGame(found);
    }
  };

  const handleScrollToWinners = () => {
    if (winnersRef.current) {
      winnersRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Close Popup Ad
  const handleClosePopupAd = () => {
    setShowPopupAd(false);
    safeSessionStorage.setItem("sevabonus777_seen_popup", "true");
  };

  // Filter Catalog lists
  const activeGames = games.filter(g => g.isActive);
  const filteredCatalog = activeGames
    .filter(g => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        g.name.toLowerCase().includes(query) ||
        g.shortDescription.toLowerCase().includes(query) ||
        g.category.toLowerCase().includes(query) ||
        (Array.isArray(g.tags) && g.tags.some(t => typeof t === "string" && t.toLowerCase().includes(query)));

      // Sub-nav filters or special pages like Blog
      if (selectedCategory === "blog" || selectedCategory === "winners") {
        return true; // render layout inside main instead
      }
      
      const matchesCategory = selectedCategory === "All" || g.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "Rating") return b.rating - a.rating;
      if (sortBy === "Downloads") return b.downloadsCount - a.downloadsCount;
      // Default to newest
      return b.createdAt.localeCompare(a.createdAt);
    });

  // Render Loader
  if (loading || !settings || !featureToggles) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-dark-black text-white">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-11 w-11 border-4 border-amber-500 border-t-transparent rounded-full shadow-[0_0_15px_rgba(245,158,11,0.3)]"
        />
        <p className="mt-4 text-xs font-black uppercase tracking-widest text-amber-500 text-glow-amber font-outfit">
          SEVA BONUS 777 Loading...
        </p>
      </div>
    );
  }

  // --- Maintenance Mode Gate (PRD Rule) ---
  if (settings.maintenanceMode && !isAdminLoggedIn) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-dark-black text-white p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md rounded-3xl border border-emerald-500/15 bg-zinc-950 p-8 shadow-2xl"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mb-4 animate-pulse">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="font-outfit text-xl font-black text-white uppercase tracking-widest leading-tight">
            {t("title.system_maintenance", currentLanguage)}
          </h2>
          <p className="mt-3 text-xs text-zinc-400 leading-relaxed font-outfit uppercase tracking-wider">
            {settings.siteName || "SEVA BONUS 777"} {t("title.system_maintenance_desc", currentLanguage) || "is currently undergoing routine security updates. Please visit us again soon!"}
          </p>
        </motion.div>

        {isSecureLoginModalOpen && (
          <SecureLoginModal
            onClose={() => setIsSecureLoginModalOpen(false)}
            onLogin={handleLoginAdmin}
            superAdmin={superAdmin}
            onRegisterSuperAdmin={handleRegisterSuperAdmin}
            currentLanguage={currentLanguage}
          />
        )}
      </div>
    );
  }

  // Find active advertisements
  const adPopup = ads.find(ad => (ad.placement === "Popup" || ad.position === "Popup") && ad.isActive);
  const adSticky = ads.find(ad => (ad.placement === "Sticky Bottom" || ad.position === "Sticky Bottom") && ad.isActive);

  return (
    <div className="min-h-screen bg-dark-black flex flex-col justify-between selection:bg-amber-600 selection:text-white font-sans text-white">
      
      {/* 1. Header Navigation and Announcements */}
      <Navbar
        settings={settings}
        featureToggles={featureToggles}
        onOpenAdmin={() => {
          if (isAdminLoggedIn) {
            setIsAdminPanelOpen(true);
          } else {
            setIsSecureLoginModalOpen(true);
          }
        }}
        isAdminLoggedIn={isAdminLoggedIn}
        onLogoutAdmin={handleLogoutAdmin}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        currentLanguage={currentLanguage}
        onChangeLanguage={handleLanguageChange}
        onScrollToWinners={handleScrollToWinners}
      />

      <main className="flex-1 pb-20">
        
        {/* Ad slot in Header if active */}
        <AdRenderer ads={ads} position="Header" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-4" />

        {/* 2. Hero Promotional Slider */}
        {selectedCategory !== "blog" && selectedCategory !== "winners" && (
          <BannerCarousel 
            banners={banners} 
            onOpenGameDetails={handleOpenGameById} 
          />
        )}

        {/* Hero ad position (between slider and winners ticker) */}
        <AdRenderer ads={ads} position="Hero" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6" />

        {/* 3. Live Victory Ticker bar (Winners Carousel - PRD Rule) */}
        {featureToggles.showWinners && winners.length > 0 && (
          <div className="bg-[#02180e]/90 border-t border-b border-emerald-500/20 py-2 mt-6 overflow-hidden select-none">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-3">
              <span className="flex items-center gap-1.5 shrink-0 rounded bg-gradient-to-r from-amber-500 to-yellow-500 px-2.5 py-1 text-[10px] font-black uppercase text-black tracking-widest shadow-md">
                <Trophy className="h-3 w-3 text-black" />
                <span>{t("title.live_wins", currentLanguage)}</span>
              </span>
              
              <div className="flex gap-2 items-center text-zinc-400 font-bold uppercase text-[10px] tracking-wider animate-marquee whitespace-nowrap overflow-x-auto scrollbar-none">
                <div className="flex gap-10 items-center">
                  {winners.map((win) => (
                    <span key={win.id} className="flex items-center gap-1.5 shrink-0">
                      <span className="text-white font-black">{win.username}</span> 
                      <span>{t("title.won", currentLanguage)}</span> 
                      <span className="text-emerald-400 font-extrabold">{win.amountWon}</span> 
                      <span>{t("title.on", currentLanguage)}</span> 
                      <span className="text-amber-400 font-black">{win.gameName}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW ROUTER FOR APP: BLOG TABS, WINNERS PAGE, CATALOGS    */}
        {/* ======================================================== */}
        
        {/* CASE A: BLOG POSTS LAYOUT */}
        {selectedCategory === "blog" ? (
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 mt-10">
            <h2 className="font-outfit text-2xl font-black text-white uppercase tracking-widest text-glow-amber">
              SEVA BONUS 777 Official Blog & Tips 📰
            </h2>
            <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">
              Read guides, redeem codes, patch notes, and tips on slots & rummy strategies.
            </p>

            <div className="mt-8 space-y-6">
              <div className="rounded-3xl border border-white/5 bg-emerald-950/20 p-6 flex flex-col md:flex-row gap-6 hover:border-emerald-500/30 transition-all">
                <img 
                  src="https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=400" 
                  alt="Rummy tips" 
                  className="h-40 w-full md:w-64 rounded-2xl object-cover border border-white/10" 
                />
                <div className="flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">RUMMY TUTORIAL</span>
                    <h3 className="text-lg font-black text-white mt-1 uppercase tracking-wide">How to Secure maximum profit on Rummy circle</h3>
                    <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                      Learn the ultimate sequence strategies and discard parameters used by pro players to win consistently on RummyCircle.
                    </p>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-4">Published: 2026-06-29 • 5 min read</span>
                </div>
              </div>

              <div className="rounded-3xl border border-white/5 bg-emerald-950/20 p-6 flex flex-col md:flex-row gap-6 hover:border-emerald-500/30 transition-all">
                <img 
                  src="https://images.unsplash.com/photo-1596838132731-3301c3fd4317?w=400" 
                  alt="Redeem codes" 
                  className="h-40 w-full md:w-64 rounded-2xl object-cover border border-white/10" 
                />
                <div className="flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">REDEEM CODES</span>
                    <h3 className="text-lg font-black text-white mt-1 uppercase tracking-wide">Active Bonus codes for SEVA BONUS 777</h3>
                    <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                      Collect the latest promotional codes. Secure free sign-up chips, cash rewards, and VIP level multipliers instantly.
                    </p>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-4">Published: 2026-06-25 • 3 min read</span>
                </div>
              </div>
            </div>
          </div>
        ) : selectedCategory === "winners" ? (
          /* CASE B: WINNERS LOG PANEL */
          <div ref={winnersRef} className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 mt-10">
            <h2 className="font-outfit text-2xl font-black text-white uppercase tracking-widest text-glow-amber font-outfit">
              Victory hall of Fame 🏆
            </h2>
            <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">
              Check daily payouts, grand jackpots, and historical winners vetted for authenticity.
            </p>

            <div className="mt-8 rounded-3xl border border-emerald-500/15 bg-emerald-950/20 overflow-hidden">
              <div className="p-6 border-b border-white/5 bg-dark-black/30">
                <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">Top 50 payouts today</h3>
              </div>
              <div className="divide-y divide-white/5 p-4">
                {winners.map((win, idx) => (
                  <div key={win.id} className="flex items-center justify-between py-3 px-2 hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-black text-amber-400 font-mono w-6">#{idx + 1}</span>
                      <div>
                        <span className="block text-xs font-black text-white uppercase">{win.username}</span>
                        <span className="block text-[10px] text-zinc-500 uppercase font-bold">{win.gameName}</span>
                      </div>
                    </div>
                    <span className="text-xs font-black text-emerald-400 font-mono">{win.amountWon}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* CASE C: CORE APP LISTINGS DIRECTORY */
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12">

            {/* Homepage banner ad position */}
            <AdRenderer ads={ads} position="Homepage" className="mb-12" />
            
            {/* Top 3 Featured Games Section */}
            {(() => {
              const topFeaturedGames = games.filter(g => g.isTop3 && g.isActive).slice(0, 3);
              if (topFeaturedGames.length > 0) {
                return (
                  <div className="mb-12 rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-emerald-950/25 via-zinc-950/45 to-zinc-950 p-6 md:p-8 space-y-6 shadow-xl relative overflow-hidden shadow-[0_0_40px_rgba(16,185,129,0.08)]">
                    <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-emerald-500/5 blur-3xl" />
                    
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-white/5 pb-4">
                      <div>
                        <span className="text-[10px] text-amber-400 font-black uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded w-fit block mb-1">
                          ⭐ HANDPICKED PREMIUM ⭐
                        </span>
                        <h3 className="font-outfit text-lg font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Crown className="h-5 w-5 text-amber-400 fill-amber-400/10" />
                          <span>TOP 3 FEATURED MISSIONS</span>
                        </h3>
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-outfit">
                          Our handpicked top premium high-payout gaming applications with exclusive cash reward missions.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {topFeaturedGames.map((game) => {
                        const isCopied = copiedGameId === game.id;
                        const handleDownload = async (e: React.MouseEvent) => {
                          e.stopPropagation();
                          try {
                            await incrementClick(game.id, game.isAPK ? "apk" : "referral");
                            loadPlatformData();
                          } catch (err) {
                            console.warn(err);
                          }
                          let finalUrl = game.isAPK ? game.apkUrl : game.referralUrl;
                          if (settings?.globalReferralCode && finalUrl && !game.isAPK) {
                            const glue = finalUrl.includes("?") ? "&" : "?";
                            finalUrl = `${finalUrl}${glue}code=${settings.globalReferralCode}`;
                          }
                          window.open(finalUrl, "_blank", "noopener,noreferrer");
                        };

                        const handleShare = (e: React.MouseEvent) => {
                          e.stopPropagation();
                          const shareUrl = `${window.location.origin}?app=${game.id}`;
                          navigator.clipboard.writeText(shareUrl).then(() => {
                            setCopiedGameId(game.id);
                            setTimeout(() => setCopiedGameId(null), 2000);
                          });
                        };

                        return (
                          <div
                            key={game.id}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-500/15 bg-emerald-950/30 p-5 shadow-2xl backdrop-blur-md hover:border-emerald-500/40 transition-all duration-300 hover:shadow-[0_12px_45px_rgba(16,185,129,0.12)] hover:-translate-y-1"
                          >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-3xl -z-10" />
                            <div>
                              {/* Top Tag Row */}
                              <div className="flex items-center justify-between mb-4">
                                <span className="flex items-center gap-1 rounded bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 text-[8px] font-black text-amber-400 uppercase tracking-widest">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  <span>MISSION</span>
                                </span>
                                {game.rating && (
                                  <span className="flex items-center gap-1 text-[10px] text-amber-400 font-black">
                                    <Star className="h-3 w-3 fill-amber-400" />
                                    <span>{game.rating}</span>
                                  </span>
                                )}
                              </div>

                              {/* App icon & info row */}
                              <div className="flex items-start gap-3">
                                <img
                                  src={game.iconUrl || "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=80"}
                                  alt={game.name}
                                  className="h-14 w-14 rounded-2xl object-cover border border-white/10 shadow-md bg-zinc-900 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-outfit text-sm font-black text-white uppercase tracking-wide leading-tight group-hover:text-amber-400 transition-colors truncate">
                                    {game.name}
                                  </h4>
                                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase mt-1 tracking-wider">
                                    {game.category}
                                  </p>
                                </div>
                              </div>

                              {/* Short description */}
                              <p className="mt-3 text-[11px] text-zinc-300 leading-relaxed font-normal line-clamp-2 uppercase tracking-wide">
                                {game.shortDescription}
                              </p>

                              {/* Bonus & Rewards row */}
                              <div className="mt-4 grid grid-cols-2 gap-2">
                                <div className="flex items-center gap-1.5 rounded-xl bg-amber-950/20 border border-amber-500/10 p-2">
                                  <span className="text-sm">🎁</span>
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold block">Bonus</span>
                                    <span className="text-[10px] font-black tracking-wide text-white truncate">
                                      {game.bonusAmount || game.signupBonus || "₹51"}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 rounded-xl bg-emerald-950/20 border border-emerald-500/10 p-2">
                                  <span className="text-sm">💰</span>
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold block">Payout</span>
                                    <span className="text-[10px] font-black tracking-wide text-white truncate">
                                      ₹{game.taskReward || "150"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Button row */}
                            <div className="mt-5 flex items-center gap-1.5">
                              {/* Download/Referral core button */}
                              <button
                                onClick={handleDownload}
                                className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black py-2 text-[9px] font-black uppercase tracking-widest shadow-md transition-all cursor-pointer"
                              >
                                <Download className="h-3 w-3 shrink-0" />
                                <span>Download</span>
                              </button>

                              {/* Details button */}
                              <button
                                onClick={() => setSelectedGame(game)}
                                className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-emerald-500/20 bg-emerald-950/10 hover:bg-emerald-950/40 text-emerald-400 py-2 text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer"
                              >
                                <Info className="h-3 w-3 shrink-0" />
                                <span>Details</span>
                              </button>

                              {/* Share button */}
                              <button
                                onClick={handleShare}
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                                  isCopied 
                                    ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400" 
                                    : "border-emerald-500/15 bg-emerald-950/10 hover:bg-emerald-950/40 text-emerald-400"
                                }`}
                                title={isCopied ? "Copied" : "Share"}
                              >
                                {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              return null;
            })()}
            
            {/* Dynamic layout split (Optional Sidebar for ads) */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Main Directory Area (Col 1-3) */}
              <div className="lg:col-span-3 space-y-8">
                
                {/* Search & Category targeted Ads */}
                {searchQuery.trim() !== "" && (
                  <AdRenderer ads={ads} position="Search Page" className="mb-6" />
                )}
                {selectedCategory !== "All" && (
                  <AdRenderer ads={ads} position="Category" className="mb-6" />
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-6">
                  <div>
                    <h2 className="font-outfit text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Flame className="h-5 w-5 text-amber-400 fill-amber-400/20" />
                      <span>{t("title.verified_gaming", currentLanguage)}</span>
                    </h2>
                    <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-0.5">
                      {t("title.verified_gaming_desc", currentLanguage)}
                    </p>
                  </div>

                  {/* Desktop Sort Options */}
                  <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/20 px-4 py-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-transparent text-xs text-amber-400 font-extrabold outline-hidden cursor-pointer uppercase tracking-wider"
                    >
                      <option value="Rating" className="bg-zinc-950 text-white">{t("title.top_scored", currentLanguage)}</option>
                      <option value="Downloads" className="bg-zinc-950 text-white">{t("title.popularity", currentLanguage)}</option>
                      <option value="Newest" className="bg-zinc-950 text-white">{t("title.newest_release", currentLanguage)}</option>
                    </select>
                  </div>
                </div>

                {/* Catalog Grid */}
                {filteredCatalog.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {filteredCatalog.map((game, index) => (
                      <React.Fragment key={game.id}>
                        <AppCard
                          game={game}
                          onOpenDetails={setSelectedGame}
                          globalReferralCode={settings.globalReferralCode}
                          onTrackAction={loadPlatformData}
                          currentLanguage={currentLanguage}
                        />
                        {/* Inject Between Cards Ad after every 2 cards */}
                        {(index + 1) % 2 === 0 && (
                          <div className="sm:col-span-1">
                            <AdRenderer ads={ads} position="Between Cards" className="h-full min-h-[160px] flex items-center justify-center" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed border-emerald-500/20 bg-emerald-950/10 p-12 text-center animate-pulse">
                    <AlertTriangle className="h-10 w-10 text-amber-400 mx-auto mb-3 animate-bounce" />
                    <h4 className="text-sm font-black uppercase text-white tracking-wider">{t("title.no_matches", currentLanguage)}</h4>
                    <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto uppercase tracking-wider">
                      {t("title.no_matches_desc", currentLanguage)}
                    </p>
                    <button
                      onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                      className="mt-5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black px-5 py-2 text-xs font-black uppercase cursor-pointer shadow-md"
                    >
                      {t("btn.clear_filters", currentLanguage)}
                    </button>
                  </div>
                )}

              </div>

              {/* Sidebar Right Column (Ads & Sticky Contacts - Col 4) */}
              <div className="space-y-6">
                
                {/* Custom Sidebar Ad space */}
                <AdRenderer ads={ads} position="Sidebar" />
                {!ads.some(ad => (ad.placement === "Sidebar" || ad.position === "Sidebar") && ad.isActive) && (
                  <div className="rounded-3xl border border-emerald-500/20 bg-emerald-950/15 p-6 shadow-md relative overflow-hidden">
                    <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-emerald-500/5 blur-xl" />
                    <Crown className="h-6 w-6 text-amber-400 mb-3 fill-amber-400/20" />
                    <h4 className="text-xs font-black uppercase text-white tracking-widest">{t("title.double_signup", currentLanguage)}</h4>
                    <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wider leading-relaxed">
                      {t("title.double_signup_desc", currentLanguage)}
                    </p>
                  </div>
                )}

                {/* Proper Premium Share & Telegram Integration Section */}
                <ShareSection
                  currentLanguage={currentLanguage}
                  supportTelegramUrl={settings.supportTelegramUrl}
                  siteName={settings.siteName}
                />

              </div>

            </div>

          </div>
        )}

        {/* Global Footer ad slot */}
        <AdRenderer ads={ads} position="Footer" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-12" />

      </main>

      {/* 4. Footer component */}
      <Footer settings={settings} currentLanguage={currentLanguage} />

      {/* 5. Details popup Overlay modal */}
      {selectedGame && (
        <AppDetailsModal
          game={selectedGame}
          onClose={() => setSelectedGame(null)}
          globalReferralCode={settings.globalReferralCode}
          onTrackAction={loadPlatformData}
          ads={ads}
          currentLanguage={currentLanguage}
          onSaveScreenshotTask={handleSaveScreenshotTask}
        />
      )}



      {/* 6. Admin Panel Drawer (Secured & Mounted only for authenticated sessions) */}
      {isAdminLoggedIn && isAdminPanelOpen && (
        <AdminPanel
          games={games}
          banners={banners}
          settings={settings}
          featureToggles={featureToggles}
          ads={ads}
          winners={winners}
          logs={logs}
          screenshotTasks={screenshotTasks}
          onSaveScreenshotTask={handleSaveScreenshotTask}
          onDeleteScreenshotTask={handleDeleteScreenshotTask}
          onClose={() => setIsAdminPanelOpen(false)}
          onSaveGame={handleSaveGame}
          onDeleteGame={handleDeleteGame}
          onSaveBanner={handleSaveBanner}
          onDeleteBanner={handleDeleteBanner}
          onSaveSettings={handleSaveSettings}
          onSaveFeatureToggles={handleSaveFeatureToggles}
          onSaveAdvertisement={handleSaveAdvertisement}
          onDeleteAdvertisement={handleDeleteAdvertisement}
          onSaveWinner={handleSaveWinner}
          onDeleteWinner={handleDeleteWinner}
          onAddLog={handleAddLog}
          isAdminLoggedIn={isAdminLoggedIn}
          onLoginAdmin={handleLoginAdmin}
          superAdmin={superAdmin}
          onRegisterSuperAdmin={handleRegisterSuperAdmin}
        />
      )}

      {/* Secure Admin Login Modal Gateway */}
      {isSecureLoginModalOpen && (
        <SecureLoginModal
          onClose={() => setIsSecureLoginModalOpen(false)}
          onLogin={handleLoginAdmin}
          superAdmin={superAdmin}
          onRegisterSuperAdmin={handleRegisterSuperAdmin}
          currentLanguage={currentLanguage}
        />
      )}

      {/* 7. Interstitial Ad Modal (PRD Requirement) */}
      <AnimatePresence>
        {showPopupAd && adPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={handleClosePopupAd} 
              className="absolute inset-0 bg-black/85 backdrop-blur-md" 
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-lg w-full rounded-3xl border border-emerald-500/20 bg-zinc-950 p-6 shadow-2xl z-10 overflow-hidden"
            >
              <button 
                onClick={handleClosePopupAd} 
                className="absolute top-4 right-4 text-zinc-500 hover:text-white cursor-pointer bg-dark-black h-8 w-8 rounded-full flex items-center justify-center border border-white/5"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mt-4">
                <AdRenderer ads={ads} position="Popup" />
              </div>

              <button
                onClick={handleClosePopupAd}
                className="mt-6 w-full rounded-full bg-zinc-900 border border-zinc-800 py-3 text-xs font-black uppercase tracking-widest text-zinc-300 hover:text-white cursor-pointer"
              >
                {t("btn.continue_platform", currentLanguage)}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 8. Sticky Bottom Ad Banner overlay (PRD Sticky Ads Requirement) */}
      {showStickyAd && adSticky && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-dark-navy/95 border-t border-amber-500/10 shadow-2xl p-2 md:p-3 flex items-center justify-center backdrop-blur-md">
          <div className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pr-12 flex justify-center items-center">
            <AdRenderer ads={ads} position="Sticky Bottom" className="border-0 shadow-none bg-transparent rounded-none max-w-4xl mx-auto" />
            <button
              onClick={() => setShowStickyAd(false)}
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-dark-black hover:text-white text-zinc-400 hover:border-white/30 transition-all cursor-pointer shadow-md"
              aria-label="Close sticky ad"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
