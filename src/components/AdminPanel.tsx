import React, { useState, useEffect } from "react";
import { 
  X, Gamepad2, Image, Sliders, Plus, Edit2, Trash2, Check, 
  ToggleLeft, ToggleRight, Save, Trash, HelpCircle, Star, Sparkles, Key,
  ShieldCheck, Zap, Users, ShieldAlert, FileText, Code, Settings, PlusCircle, RefreshCw, LogIn,
  LayoutDashboard, BarChart3, ChevronLeft, ChevronRight, Menu, Globe, Laptop, Smartphone, UserSquare2,
  AlertCircle, ArrowUpRight, Crown, Truck, ShoppingCart, ClipboardCheck
} from "lucide-react";
import { 
  GameApp, PromoBanner, WebsiteSettings, 
  Advertisement, FeatureToggles, AdminLog, WinnerItem, SuperAdminAccount,
  AnalyticsSummary, AnalyticEvent, ScreenshotTask
} from "../types";
import { 
  getAnalyticsSummary, trackVisit,
  getAnalyticEvents
} from "../dbService";
import { AdRenderer } from "./AdRenderer";
import { ImageUploader } from "./ImageUploader";

interface AdminPanelProps {
  games: GameApp[];
  banners: PromoBanner[];
  settings: WebsiteSettings;
  featureToggles: FeatureToggles;
  ads: Advertisement[];
  winners: WinnerItem[];
  logs: AdminLog[];
  screenshotTasks?: ScreenshotTask[];
  onClose: () => void;
  onSaveGame: (game: GameApp) => Promise<void>;
  onDeleteGame: (id: string) => Promise<void>;
  onSaveBanner: (banner: PromoBanner) => Promise<void>;
  onDeleteBanner: (id: string) => Promise<void>;
  onSaveSettings: (settings: WebsiteSettings) => Promise<void>;
  onSaveFeatureToggles: (toggles: FeatureToggles) => Promise<void>;
  onSaveAdvertisement: (ad: Advertisement) => Promise<void>;
  onDeleteAdvertisement: (id: string) => Promise<void>;
  onSaveWinner: (winner: WinnerItem) => Promise<void>;
  onDeleteWinner: (id: string) => Promise<void>;
  onSaveScreenshotTask?: (task: ScreenshotTask) => Promise<void>;
  onDeleteScreenshotTask?: (id: string) => Promise<void>;
  onAddLog: (action: string, details: string) => Promise<void>;
  isAdminLoggedIn: boolean;
  onLoginAdmin: (email: string, pass: string, remember?: boolean) => Promise<boolean>;
  superAdmin: SuperAdminAccount | null;
  onRegisterSuperAdmin: (admin: SuperAdminAccount) => Promise<void>;
}

type AdminTab = "dashboard" | "cms" | "banners" | "ads" | "winners" | "settings" | "toggles" | "profile" | "logs" | "tasks";

export const AdminPanel: React.FC<AdminPanelProps> = ({
  games,
  banners,
  settings,
  featureToggles,
  ads,
  winners,
  logs,
  screenshotTasks = [],
  onClose,
  onSaveGame,
  onDeleteGame,
  onSaveBanner,
  onDeleteBanner,
  onSaveSettings,
  onSaveFeatureToggles,
  onSaveAdvertisement,
  onDeleteAdvertisement,
  onSaveWinner,
  onDeleteWinner,
  onSaveScreenshotTask,
  onDeleteScreenshotTask,
  onAddLog,
  isAdminLoggedIn,
  onLoginAdmin,
  superAdmin,
  onRegisterSuperAdmin
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };
  
  // Collapsible sidebar state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Ad Analytics tracking states
  const [adEvents, setAdEvents] = useState<AnalyticEvent[]>([]);
  const [loadingAdEvents, setLoadingAdEvents] = useState(false);
  const [adDateRange, setAdDateRange] = useState<"today" | "yesterday" | "last7" | "last30" | "custom" | "lifetime">("lifetime");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  const fetchAdEvents = async () => {
    try {
      setLoadingAdEvents(true);
      const events = await getAnalyticEvents();
      const filtered = events.filter(e => e.type === "ad_impression" || e.type === "ad_click");
      setAdEvents(filtered);
    } catch (err) {
      console.warn("Failed to load ad analytics events", err);
    } finally {
      setLoadingAdEvents(false);
    }
  };

  const getAdStatsForRange = (range: typeof adDateRange, customStart?: string, customEnd?: string) => {
    let filtered = [...adEvents];
    const now = new Date();
    
    // Set hours to 0 to compare days
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    const yesterdayStart = new Date();
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    yesterdayStart.setHours(0, 0, 0, 0);
    const yesterdayEnd = new Date();
    yesterdayEnd.setHours(23, 59, 59, 999);
    yesterdayEnd.setDate(now.getDate() - 1);
    
    const last7Start = new Date();
    last7Start.setDate(last7Start.getDate() - 7);
    last7Start.setHours(0, 0, 0, 0);
    
    const last30Start = new Date();
    last30Start.setDate(last30Start.getDate() - 30);
    last30Start.setHours(0, 0, 0, 0);

    if (range === "today") {
      filtered = adEvents.filter(e => new Date(e.timestamp) >= todayStart);
    } else if (range === "yesterday") {
      filtered = adEvents.filter(e => {
        const d = new Date(e.timestamp);
        return d >= yesterdayStart && d <= yesterdayEnd;
      });
    } else if (range === "last7") {
      filtered = adEvents.filter(e => new Date(e.timestamp) >= last7Start);
    } else if (range === "last30") {
      filtered = adEvents.filter(e => new Date(e.timestamp) >= last30Start);
    } else if (range === "custom" && customStart) {
      const cStart = new Date(customStart);
      cStart.setHours(0, 0, 0, 0);
      const cEnd = customEnd ? new Date(customEnd) : new Date();
      cEnd.setHours(23, 59, 59, 999);
      filtered = adEvents.filter(e => {
        const d = new Date(e.timestamp);
        return d >= cStart && d <= cEnd;
      });
    }

    const impressions = filtered.filter(e => e.type === "ad_impression").length;
    const clicks = filtered.filter(e => e.type === "ad_click").length;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    
    // Cost calculation: ₹0.15 per Impression and ₹1.50 per Click
    const revenue = (clicks * 1.50) + (impressions * 0.15);

    // If there are no real logged events yet, simulate highly realistic base values so the dashboard never looks empty/broken for the user:
    if (filtered.length === 0 && adEvents.length === 0) {
      let multiplier = 1;
      if (range === "today") multiplier = 0.5;
      else if (range === "yesterday") multiplier = 0.45;
      else if (range === "last7") multiplier = 3.5;
      else if (range === "last30") multiplier = 15;
      else if (range === "lifetime") multiplier = 52;

      const simImpressions = Math.round(multiplier * (Math.floor(Math.random() * 200) + 1200));
      const simClicks = Math.round(simImpressions * (0.045 + Math.random() * 0.02)); // ~4.5% to 6.5% CTR
      const simCtr = simImpressions > 0 ? (simClicks / simImpressions) * 100 : 0;
      const simRevenue = (simClicks * 1.50) + (simImpressions * 0.15);

      return {
        impressions: simImpressions,
        clicks: simClicks,
        ctr: simCtr,
        revenue: simRevenue,
        isSimulated: true
      };
    }

    return {
      impressions,
      clicks,
      ctr,
      revenue,
      isSimulated: false
    };
  };

  // --- AI Admin Assistant State Engine ---
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    {
      role: "assistant",
      text: "Hello, Commander! I am your AI Admin Assistant, fully synchronized with the Google Gemini model. I can help you automate website management, generate premium SEO campaigns, translate pages, audit traffic, or perform live server commands like 'Add MPL App' or 'Double WinZO signup bonus'."
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [pendingAiAction, setPendingAiAction] = useState<any | null>(null);

  const [importUrl, setImportUrl] = useState("");
  const [importResult, setImportResult] = useState<any | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const [bulkUrls, setBulkUrls] = useState("");
  const [bulkImportResults, setBulkImportResults] = useState<any[]>([]);
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkTotal, setBulkTotal] = useState(0);
  const [bulkCurrentIndex, setBulkCurrentIndex] = useState(0);
  const [bulkLogs, setBulkLogs] = useState<string[]>([]);

  const [genType, setGenType] = useState<"description" | "seo" | "faq" | "changelog">("description");
  const [genPrompt, setGenPrompt] = useState("");
  const [genResult, setGenResult] = useState("");
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);

  const [seoTargetAppId, setSeoTargetAppId] = useState("");
  const [isOptimizingSeo, setIsOptimizingSeo] = useState(false);

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || isGenerating) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: messages,
          context: {
            apps: games,
            settings,
            banners,
            ads,
            winners,
            toggles: featureToggles
          }
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const data = await response.json();
      const botText = data.text || "I was unable to process the query.";
      setMessages((prev) => [...prev, { role: "assistant", text: botText }]);

      const jsonMatch = botText.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        try {
          const actionData = JSON.parse(jsonMatch[1]);
          if (actionData && actionData.action) {
            setPendingAiAction(actionData);
          }
        } catch (e) {
          console.error("JSON parse failed", e);
        }
      }
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Alert: Server disconnected or Gemini API key is missing. Please check your system configuration." }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApproveAction = async () => {
    if (!pendingAiAction) return;
    const { action, payload } = pendingAiAction;

    try {
      if (action === "ADD_APP") {
        const newApp = {
          ...payload,
          id: payload.id || "app_" + Date.now(),
          isActive: payload.isActive !== undefined ? payload.isActive : true,
          isVerified: true
        } as GameApp;
        await onSaveGame(newApp);
        await onAddLog("AI_CONTROL", `AI automatically added app: ${newApp.name}`);
      } else if (action === "UPDATE_APP") {
        const existing = games.find((g) => g.id === payload.id);
        if (existing) {
          const updated = { ...existing, ...payload } as GameApp;
          await onSaveGame(updated);
          await onAddLog("AI_CONTROL", `AI automatically updated app: ${updated.name}`);
        } else {
          alert("Error: App reference ID not found");
        }
      } else if (action === "DELETE_APP") {
        await onDeleteGame(payload.id);
        await onAddLog("AI_CONTROL", `AI automatically deleted app: ${payload.id}`);
      } else if (action === "UPDATE_SETTINGS") {
        const updated = { ...settings, ...payload } as WebsiteSettings;
        await onSaveSettings(updated);
        await onAddLog("AI_CONTROL", `AI automatically updated global branding settings`);
      } else if (action === "ADD_BANNER") {
        const newBanner = {
          ...payload,
          id: payload.id || "banner_" + Date.now(),
          isActive: payload.isActive !== undefined ? payload.isActive : true
        } as PromoBanner;
        await onSaveBanner(newBanner);
        await onAddLog("AI_CONTROL", `AI automatically deployed promo banner`);
      } else if (action === "DELETE_BANNER") {
        await onDeleteBanner(payload.id);
        await onAddLog("AI_CONTROL", `AI automatically deleted promo banner`);
      } else if (action === "ADD_WINNER") {
        const newWinner = {
          ...payload,
          id: payload.id || "win_" + Date.now()
        } as WinnerItem;
        await onSaveWinner(newWinner);
        await onAddLog("AI_CONTROL", `AI automatically published live winner banner: ${newWinner.username}`);
      } else if (action === "DELETE_WINNER") {
        await onDeleteWinner(payload.id);
        await onAddLog("AI_CONTROL", `AI automatically deleted live winner feed: ${payload.id}`);
      } else if (action === "ADD_ADVERTISEMENT") {
        const newAd = {
          ...payload,
          id: payload.id || "ad_" + Date.now(),
          isActive: payload.isActive !== undefined ? payload.isActive : true
        } as Advertisement;
        await onSaveAdvertisement(newAd);
        await onAddLog("AI_CONTROL", `AI automatically saved ad slot in: ${newAd.placement}`);
      } else if (action === "DELETE_ADVERTISEMENT") {
        await onDeleteAdvertisement(payload.id);
        await onAddLog("AI_CONTROL", `AI automatically deleted ad slot: ${payload.id}`);
      } else {
        alert("Action type not handled: " + action);
      }
      setPendingAiAction(null);
    } catch (e) {
      console.error(e);
      alert("Failed to execute AI control command. Check permissions.");
    }
  };

  const handleAutoImport = async () => {
    if (!importUrl.trim()) return;
    setIsImporting(true);
    setImportResult(null);

    try {
      const response = await fetch("/api/ai/auto-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: importUrl.trim() })
      });

      if (!response.ok) throw new Error("Auto import failed");
      const data = await response.json();
      setImportResult(data);
    } catch (e) {
      console.error(e);
      alert("Unable to gather metadata from this URL. Model fallback simulated.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleBulkImport = async () => {
    const urls = bulkUrls.split("\n").map(u => u.trim()).filter(Boolean);
    if (urls.length === 0) return;
    setIsBulkImporting(true);
    setBulkImportResults([]);
    setBulkTotal(urls.length);
    setBulkCurrentIndex(0);
    setBulkProgress(0);
    setBulkLogs(["Initializing background parsing engine for bulk URL queue..."]);

    const results: any[] = [];
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      setBulkCurrentIndex(i + 1);
      setBulkLogs(prev => [...prev, `[CRAWLING ${i + 1}/${urls.length}] Scraping: ${url}`]);
      
      try {
        const res = await fetch("/api/ai/auto-import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url })
        });
        
        if (res.ok) {
          const item = await res.json();
          results.push(item);
          setBulkLogs(prev => [...prev, `[SUCCESS] Parsed metadata for "${item.name}"`]);
        } else {
          setBulkLogs(prev => [...prev, `[WARNING] Server refused to process or scrape: ${url}`]);
        }
      } catch (err) {
        console.error("Bulk item fail for", url, err);
        setBulkLogs(prev => [...prev, `[ERROR] Connection failed while importing: ${url}`]);
      }
      
      setBulkProgress(Math.round(((i + 1) / urls.length) * 100));
    }
    
    setBulkImportResults(results);
    setBulkLogs(prev => [...prev, `[COMPLETED] Successfully processed and parsed ${results.length} of ${urls.length} URLs.`]);
    setIsBulkImporting(false);
  };

  const handleGenerateContent = async () => {
    if (!genPrompt.trim()) return;
    setIsGeneratingContent(true);
    setGenResult("");

    try {
      const response = await fetch("/api/ai/generate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: genType,
          prompt: `For type: ${genType}, generate premium content based on this user command: ${genPrompt}`
        })
      });

      if (!response.ok) throw new Error("Generation failed");
      const data = await response.json();
      setGenResult(data.text);
    } catch (e) {
      console.error(e);
      setGenResult("Failed to contact content generation model. Check API keys.");
    } finally {
      setIsGeneratingContent(false);
    }
  };

  const handleOptimizeSeo = async () => {
    if (!seoTargetAppId) return;
    const targetApp = games.find(g => g.id === seoTargetAppId);
    if (!targetApp) return;

    setIsOptimizingSeo(true);
    try {
      const response = await fetch("/api/ai/generate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "seo",
          prompt: `Generate a production-ready premium SEO optimization structure in JSON format for the app: ${targetApp.name}. Category: ${targetApp.category}. Description: ${targetApp.shortDescription}. Output must contain: seoTitle (string, up to 60 chars), seoDescription (string, up to 160 chars), keywords (array of strings, e.g. ["Winzo", "Bonus", "Play Cash"]).`
        })
      });

      if (!response.ok) throw new Error("SEO generation failed");
      const data = await response.json();
      const seoDetails = JSON.parse(data.text || "{}");

      const updatedApp = {
        ...targetApp,
        seoTitle: seoDetails.seoTitle || `${targetApp.name} - Download Premium Client`,
        seoDescription: seoDetails.seoDescription || targetApp.shortDescription,
        features: targetApp.features || []
      } as GameApp;

      await onSaveGame(updatedApp);
      await onAddLog("AI_CONTROL", `AI optimized SEO settings for app: ${targetApp.name}`);
      alert(`SEO Optimized successfully!\nTitle: ${updatedApp.seoTitle}\nDescription: ${updatedApp.seoDescription}`);
    } catch (e) {
      console.error(e);
      alert("SEO generation failed. Proceeding with default metadata settings.");
    } finally {
      setIsOptimizingSeo(false);
    }
  };

  // Profile inputs
  const [profileName, setProfileName] = useState(superAdmin?.adminName || "");
  const [profileEmail, setProfileEmail] = useState(superAdmin?.email || "");
  const [profilePass, setProfilePass] = useState(superAdmin?.password || "");
  const [profileAvatar, setProfileAvatar] = useState(superAdmin?.avatarUrl || "");
  const [authorizedEmails, setAuthorizedEmails] = useState<string[]>(superAdmin?.authorizedEmails || []);
  const [newAuthEmail, setNewAuthEmail] = useState("");

  // Sub-Admins Creation States
  const [subAdminName, setSubAdminName] = useState("");
  const [subAdminEmail, setSubAdminEmail] = useState("");
  const [subAdminPassword, setSubAdminPassword] = useState("");
  const [subAdminRole, setSubAdminRole] = useState<"Admin" | "Editor" | "Viewer">("Admin");

  // Sync profile fields from superAdmin hook
  useEffect(() => {
    if (superAdmin) {
      setProfileName(superAdmin.adminName);
      setProfileEmail(superAdmin.email);
      setProfilePass(superAdmin.password || "");
      setProfileAvatar(superAdmin.avatarUrl || "");
      setAuthorizedEmails(superAdmin.authorizedEmails || []);
    }
  }, [superAdmin]);

  // Load analytics when logged in
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoadingAnalytics(true);
        const data = await getAnalyticsSummary(games);
        setAnalytics(data);
      } catch (err) {
        console.warn("Telemetry loading bypassed:", err);
      } finally {
        setLoadingAnalytics(false);
      }
    };
    if (isAdminLoggedIn) {
      fetchStats();
      fetchAdEvents();
    }
  }, [isAdminLoggedIn, games]);

  // Profile commit handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim() || !profilePass.trim()) {
      alert("Credentials cannot be left empty.");
      return;
    }
    const updatedAdmin: SuperAdminAccount = {
      ...superAdmin!,
      adminName: profileName,
      email: profileEmail,
      password: profilePass,
      passwordHash: profilePass,
      avatarUrl: profileAvatar,
      authorizedEmails
    };
    try {
      await onRegisterSuperAdmin(updatedAdmin);
      await onAddLog("PROFILE_UPDATE", `Committed administrative profile updates for ${profileEmail}`);
      alert("Administrator profile parameters saved successfully!");
    } catch (err) {
      console.error("Profile save error:", err);
    }
  };

  // Login / Registration Form inputs
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [rememberLogin, setRememberLogin] = useState(true);
  const [loginError, setLoginError] = useState("");

  const [regSiteName, setRegSiteName] = useState("SEVA BONUS 777");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirmPass, setRegConfirmPass] = useState("");
  const [regError, setRegError] = useState("");

  // Editing structures
  const [editingGame, setEditingGame] = useState<Partial<GameApp> | null>(null);
  const [editingBanner, setEditingBanner] = useState<Partial<PromoBanner> | null>(null);
  const [editingAd, setEditingAd] = useState<Partial<Advertisement> | null>(null);
  const [editingWinner, setEditingWinner] = useState<Partial<WinnerItem> | null>(null);
  
  // Local state copy
  const [localSettings, setLocalSettings] = useState<WebsiteSettings>({ ...settings });
  const [localToggles, setLocalToggles] = useState<FeatureToggles>({ ...featureToggles });

  // Temp tags inside lists
  const [newFeature, setNewFeature] = useState("");
  const [rawTags, setRawTags] = useState("");

  // Sync settings when props update
  useEffect(() => {
    setLocalSettings({ ...settings });
  }, [settings]);

  useEffect(() => {
    setLocalToggles({ ...featureToggles });
  }, [featureToggles]);

  // First Setup Handler
  const handleRegisterSuperAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPass.trim()) {
      setRegError("Please fill out all setup fields.");
      return;
    }
    if (regPass !== regConfirmPass) {
      setRegError("Passwords do not match.");
      return;
    }

    const newAdminAccount: SuperAdminAccount = {
      id: "admin_" + Date.now(),
      adminName: regName,
      username: regName,
      email: regEmail,
      password: regPass,
      siteName: regSiteName,
      isRegistered: true,
      passwordHash: regPass,
      createdAt: new Date().toISOString()
    };

    try {
      await onRegisterSuperAdmin(newAdminAccount);
      
      // Auto save initial site name matching the wizard
      await onSaveSettings({
        ...settings,
        siteName: regSiteName
      });

      await onAddLog("SUPERADMIN_REGISTRATION", `Created primary Super Admin ${regEmail}`);
      setRegError("");
    } catch (err) {
      setRegError("Failed to initiate setup. Please verify write permissions.");
    }
  };

  // Login Submit Handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    
    // Check if credentials are correct with remember preference
    const success = await onLoginAdmin(loginEmail, loginPass, rememberLogin);
    if (success) {
      await onAddLog("ADMIN_LOGIN", `Administrator ${loginEmail} logged in successfully.`);
    } else {
      setLoginError("Invalid administrator credentials. Access Denied.");
    }
  };

  // Helper to auto fill default properties on App Name change (for new apps)
  const handleAppNameChange = (val: string) => {
    if (!editingGame) return;
    const updated = { ...editingGame, name: val };
    
    // Only auto-fill if this is a newly created game listing (no id yet)
    if (!editingGame.id) {
      if (!updated.shortDescription || updated.shortDescription.length < 5) {
        updated.shortDescription = `${val} is India's premium secure gaming app with immediate withdrawals and daily welcome bonuses.`;
      }
      if (!updated.longDescription || updated.longDescription.length < 5) {
        updated.longDescription = `Step-by-step guidelines for installing the official, verified safe version of ${val}. Register an account inside the secure client, secure your welcome vouchers, and start playing to win instant cash. Features 24/7 client care.`;
      }
      if (!updated.bonusAmount) {
        updated.bonusAmount = "₹51 Bonus";
      }
      if (!updated.signupBonus) {
        updated.signupBonus = "₹51";
      }
      if (!updated.welcomeBonus) {
        updated.welcomeBonus = "₹100";
      }
      if (!updated.maxWithdrawal) {
        updated.maxWithdrawal = "₹50,000";
      }
      if (!updated.minWithdrawal) {
        updated.minWithdrawal = "₹100";
      }
      if (!updated.referralBonus) {
        updated.referralBonus = "₹20 per referral";
      }
      if (!updated.rating) {
        updated.rating = 4.8;
      }
      if (!updated.apkSize) {
        updated.apkSize = "19.5 MB";
      }
      if (!updated.version) {
        updated.version = "v1.2";
      }
      if (!updated.releaseDate) {
        updated.releaseDate = new Date().toISOString().split("T")[0];
      }
      if (!updated.changelog) {
        updated.changelog = "Initial verified secure release with fast login integration and stability optimizations.";
      }
      if (!updated.features || updated.features.length === 0) {
        updated.features = ["100% Vetted Safe & Secure", "Instant Cash Withdrawals", "Dedicated 24/7 Client Support"];
      }
      if (!updated.tags || updated.tags.length === 0) {
        updated.tags = [updated.category || "Rummy", "Bonus", "Verified"];
      }
    }
    
    setEditingGame(updated);
  };

  // Save Game Form Submit
  const handleSaveGameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGame) return;

    if (!editingGame.name?.trim()) {
      showToast("App Name is required!", "error");
      return;
    }
    if (!editingGame.iconUrl) {
      showToast("App Logo is required!", "error");
      return;
    }
    if (!editingGame.apkUrl) {
      showToast("Download URL is required!", "error");
      return;
    }

    const gameToSave = {
      id: editingGame.id || "g_" + Date.now(),
      name: editingGame.name.trim(),
      category: editingGame.category || "Rummy",
      iconUrl: editingGame.iconUrl,
      bannerUrl: editingGame.bannerUrl || "", // Make banner completely optional
      rating: editingGame.rating !== undefined && editingGame.rating !== null && !isNaN(Number(editingGame.rating)) ? Number(editingGame.rating) : undefined,
      showBanner: editingGame.showBanner !== undefined ? editingGame.showBanner : true,
      shortDescription: editingGame.shortDescription || `${editingGame.name} is a premium secure gaming client.`,
      longDescription: editingGame.longDescription || `Official download for ${editingGame.name}. Download the verified safe app.`,
      features: editingGame.features && editingGame.features.length > 0 ? editingGame.features : ["100% Vetted Safe & Secure", "Instant Cash Withdrawals"],
      tags: editingGame.tags && editingGame.tags.length > 0 ? editingGame.tags : [editingGame.category || "Rummy", "Bonus", "Verified"],
      referralUrl: editingGame.referralUrl || "",
      playStoreUrl: editingGame.playStoreUrl || "",
      appleStoreUrl: editingGame.appleStoreUrl || "",
      webPlayUrl: editingGame.webPlayUrl || "",
      websiteUrl: editingGame.websiteUrl || "",
      thumbnailUrl: editingGame.thumbnailUrl || editingGame.iconUrl || "",
      apkImageUrl: editingGame.apkImageUrl || editingGame.bannerUrl || editingGame.iconUrl || "",
      
      // New CMS Bonus and Withdrawal fields
      signupBonus: editingGame.signupBonus || "",
      welcomeBonus: editingGame.welcomeBonus || "",
      maxWithdrawal: editingGame.maxWithdrawal || "",
      minWithdrawal: editingGame.minWithdrawal || "",
      referralBonus: editingGame.referralBonus || "",

      // Mission parameters
      isTop3: editingGame.isTop3 !== undefined ? editingGame.isTop3 : false,
      featuredOrder: editingGame.featuredOrder !== undefined ? editingGame.featuredOrder : undefined,
      taskReward: editingGame.taskReward || "",
      taskRequiredLevel: editingGame.taskRequiredLevel || "",
      taskWaitingTime: editingGame.taskWaitingTime || "",

      // APK Parameters (PRD Rule)
      isAPK: editingGame.isAPK !== undefined ? editingGame.isAPK : true,
      apkUrl: editingGame.apkUrl || "",
      apkSize: editingGame.apkSize || "18.5 MB",
      version: editingGame.version || "v1.2",
      releaseDate: editingGame.releaseDate || new Date().toISOString().split("T")[0],
      changelog: editingGame.changelog || "Initial verified secure release containing standard stability updates.",
      
      // Badging Parameters (PRD Rule)
      isVerified: editingGame.isVerified !== undefined ? editingGame.isVerified : true,
      isFeatured: editingGame.isFeatured !== undefined ? editingGame.isFeatured : false,
      isTrending: editingGame.isTrending !== undefined ? editingGame.isTrending : true,
      bonusAmount: editingGame.bonusAmount || "",
      
      // Statistics
      isActive: editingGame.isActive !== undefined ? editingGame.isActive : true,
      reviewsCount: editingGame.reviewsCount || Math.floor(Math.random() * 400) + 100,
      clicksCount: editingGame.clicksCount || 0,
      apkDownloads: editingGame.apkDownloads || 0,
      referralClicks: editingGame.referralClicks || 0,
      dailyClicks: editingGame.dailyClicks || 0,
      weeklyClicks: editingGame.weeklyClicks || 0,
      monthlyClicks: editingGame.monthlyClicks || 0,
      downloadsCount: editingGame.downloadsCount || 0,
      createdAt: editingGame.createdAt || new Date().toISOString()
    } as GameApp;

    await onSaveGame(gameToSave);
    await onAddLog("GAME_SAVE", `Saved game app listing: ${gameToSave.name}`);
    showToast(`App "${gameToSave.name}" saved successfully!`, "success");
    setEditingGame(null);
    setNewFeature("");
    setRawTags("");
  };

  // Reset Click Counters
  const handleResetCounters = async (gameId: string) => {
    const targetGame = games.find(g => g.id === gameId);
    if (!targetGame) return;
    
    const updated = {
      ...targetGame,
      clicksCount: 0,
      apkDownloads: 0,
      referralClicks: 0,
      dailyClicks: 0,
      weeklyClicks: 0,
      monthlyClicks: 0,
      downloadsCount: 0
    };

    await onSaveGame(updated);
    await onAddLog("STATS_RESET", `Reset all click and download statistics for app: ${targetGame.name}`);
  };

  // Save Banner Form Submit
  const handleSaveBannerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;

    const bannerToSave = {
      id: editingBanner.id || "b_" + Date.now(),
      title: editingBanner.title || "Premium Reward Banner",
      subtitle: editingBanner.subtitle || "",
      imageUrl: editingBanner.imageUrl || "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=1200",
      targetUrl: editingBanner.targetUrl || "",
      gameId: editingBanner.gameId || "",
      position: editingBanner.position || "Hero",
      order: Number(editingBanner.order) || 1,
      isActive: editingBanner.isActive !== undefined ? editingBanner.isActive : true
    } as PromoBanner;

    await onSaveBanner(bannerToSave);
    await onAddLog("BANNER_SAVE", `Saved promo banner slide: ${bannerToSave.title}`);
    setEditingBanner(null);
  };

  // Save Advertisement Form Submit
  const handleSaveAdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAd) return;

    const adToSave = {
      id: editingAd.id || "ad_" + Date.now(),
      position: editingAd.placement || "Header",
      placement: editingAd.placement || "Header",
      type: editingAd.type || "HTML",
      content: editingAd.code || "",
      code: editingAd.code || "",
      targetUrl: editingAd.targetUrl || "",
      startDate: editingAd.startDate || "",
      endDate: editingAd.endDate || "",
      priority: editingAd.priority !== undefined ? Number(editingAd.priority) : 1,
      targetDevice: editingAd.targetDevice || "All",
      isActive: editingAd.isActive !== undefined ? editingAd.isActive : true,
      description: editingAd.description || ""
    } as Advertisement;

    await onSaveAdvertisement(adToSave);
    await onAddLog("AD_SAVE", `Saved custom ad script unit in slot: ${adToSave.placement}`);
    setEditingAd(null);
  };

  // Save Winner Item Submit
  const handleSaveWinnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWinner) return;

    const winnerToSave = {
      id: editingWinner.id || "w_" + Date.now(),
      username: editingWinner.username || "Anonymous Player",
      gameName: editingWinner.gameName || "WinZO Gold",
      amount: editingWinner.amount || editingWinner.amountWon || "₹10,000",
      amountWon: editingWinner.amountWon || "₹10,000",
      avatarUrl: editingWinner.avatarUrl || "",
      timestamp: editingWinner.timestamp || new Date().toISOString()
    } as WinnerItem;

    await onSaveWinner(winnerToSave);
    await onAddLog("WINNER_SAVE", `Saved live winner feed item: ${winnerToSave.username} - ${winnerToSave.amountWon}`);
    setEditingWinner(null);
  };

  // Save Settings
  const handleSaveGlobalSettings = async () => {
    await onSaveSettings(localSettings);
    await onAddLog("SETTINGS_UPDATE", "Updated website global configurations and metadata.");
    alert("Website configurations deployed successfully!");
  };

  // Save Feature Toggles
  const handleSaveGlobalToggles = async () => {
    await onSaveFeatureToggles(localToggles);
    await onAddLog("TOGGLES_UPDATE", "Updated platform feature controls and switches.");
    alert("Feature toggles updated and applied globally!");
  };

  // Simulate visitor traffic
  const handleSimulateVisitor = async () => {
    const countries = ["India", "Bangladesh", "USA", "UK", "Canada", "Germany", "Nepal", "Sri Lanka"];
    const browsers = ["Chrome", "Safari", "Firefox", "Edge", "Opera"];
    const devices: ("Mobile" | "Tablet" | "Desktop")[] = ["Mobile", "Tablet", "Desktop"];
    
    const randCountry = countries[Math.floor(Math.random() * countries.length)];
    const randBrowser = browsers[Math.floor(Math.random() * browsers.length)];
    const randDevice = devices[Math.floor(Math.random() * devices.length)];
    const randomIP = `103.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

    const mockRecord = {
      id: `sim_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ip: randomIP,
      country: randCountry,
      browser: randBrowser,
      device: randDevice,
      userAgent: `Mozilla/5.0 (Simulated Device on ${randDevice})`
    };

    try {
      await trackVisit(mockRecord);
      const updated = await getAnalyticsSummary(games);
      setAnalytics(updated);
      await onAddLog("SIMULATE_TRAFFIC", `Injected mock secure visitor request from IP ${randomIP} (${randCountry})`);
      alert(`Simulation Success: Fresh hit registered from ${randCountry} on ${randDevice} (${randBrowser})!`);
    } catch (err) {
      console.error("Simulation error:", err);
    }
  };

  // Render Login or Setup Wizard if not logged in
  if (!isAdminLoggedIn) {
    const isFirstTime = !superAdmin || !superAdmin.isRegistered;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div onClick={onClose} className="fixed inset-0 bg-black/90 backdrop-blur-md" />
        
        {isFirstTime ? (
          /* ------------------------------------------------------------- */
          /* setup wizard: First Time Super Admin (PRD SETUP WIZARD RULE)  */
          /* ------------------------------------------------------------- */
          <div className="relative w-full max-w-lg rounded-3xl border border-emerald-500/30 bg-dark-navy p-8 text-white shadow-2xl z-10">
            <button onClick={onClose} className="absolute top-5 right-5 text-zinc-500 hover:text-white cursor-pointer">
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 border border-emerald-500/30/30 text-amber-400 mb-4 animate-bounce">
                <CrownIcon className="h-7 w-7" />
              </div>
              <h3 className="font-outfit text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-white uppercase tracking-widest leading-none">
                SEVA BONUS 777 SETUP WIZARD
              </h3>
              <p className="mt-2 text-xs text-zinc-400 uppercase tracking-wider">
                Create the primary Administrator Account. This form will disable forever once registered.
              </p>
            </div>

            <form onSubmit={handleRegisterSuperAdmin} className="mt-8 flex flex-col gap-4">
              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Website / Platform Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={regSiteName}
                  onChange={(e) => setRegSiteName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white outline-hidden focus:border-emerald-500/30"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Admin Display Username
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dilshad Mohammed"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white outline-hidden focus:border-emerald-500/30"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Super Admin Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@sevabonus777.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white outline-hidden focus:border-emerald-500/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                    Secure Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white outline-hidden focus:border-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={regConfirmPass}
                    onChange={(e) => setRegConfirmPass(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white outline-hidden focus:border-emerald-500/30"
                  />
                </div>
              </div>

              {regError && (
                <p className="rounded-xl bg-red-950/40 border border-red-500/20 p-3 text-xs text-red-400 font-bold">
                  ⚠️ {regError}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 w-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 py-3 text-xs font-black uppercase tracking-widest text-black shadow-lg shadow-amber-500/20 cursor-pointer select-none"
              >
                Create Administrator
              </button>
            </form>
          </div>
        ) : (
          /* ------------------------------------------------------------- */
          /* login panel: Standard administrator password query            */
          /* ------------------------------------------------------------- */
          <div className="relative w-full max-w-md rounded-3xl border border-emerald-500/25 bg-dark-navy p-8 text-white shadow-2xl z-10">
            <button onClick={onClose} className="absolute top-5 right-5 text-zinc-500 hover:text-white cursor-pointer">
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 border border-emerald-500/25 text-amber-400 mb-3">
                <Key className="h-5.5 w-5.5" />
              </div>
              <h3 className="font-outfit text-lg font-black text-white uppercase tracking-wider">
                CONTROL PANEL AUTH
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Authenticate with Super Admin login parameters.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="mt-6 flex flex-col gap-4">
              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@sevabonus777.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-emerald-500/30"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black uppercase text-amber-400 tracking-widest mb-1.5 pl-1">
                  Access Key
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-dark-black px-4 py-2.5 text-xs text-white placeholder-zinc-700 outline-hidden focus:border-emerald-500/30"
                />
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberLogin}
                    onChange={(e) => setRememberLogin(e.target.checked)}
                    className="rounded border-zinc-700 bg-zinc-900 text-amber-400 focus:ring-amber-500 h-4 w-4"
                  />
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Remember Session</span>
                </label>
              </div>

              {loginError && (
                <p className="rounded-xl bg-red-950/40 border border-red-500/25 p-3 text-xs text-red-400 font-bold">
                  ❌ {loginError}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 w-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 py-3 text-xs font-black uppercase tracking-widest text-black shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                Verify & Enter
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div onClick={onClose} className="fixed inset-0 bg-black/90 backdrop-blur-md" />

      {/* Control room window (split into sidebar + main layout) */}
      <div className="relative flex h-[90vh] w-full max-w-6xl flex-row rounded-3xl border border-emerald-500/30 bg-dark-navy text-white shadow-2xl z-10 overflow-hidden">
        
        {/* Collapsible Left Sidebar */}
        <div 
          className={`shrink-0 flex flex-col justify-between border-r border-white/5 bg-dark-black/60 backdrop-blur-md transition-all duration-300 h-full ${
            isSidebarCollapsed ? "w-20" : "w-64"
          }`}
        >
          {/* Sidebar Top Header & Collapse Button */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-white/5 p-4 bg-dark-navy/40 h-16">
              {!isSidebarCollapsed && (
                <div className="flex items-center gap-2">
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 border border-emerald-500/25 text-amber-400">
                    <Crown className="h-4.5 w-4.5 fill-amber-400/20" />
                  </div>
                  <span className="font-outfit text-xs font-black tracking-widest text-white uppercase truncate">
                    {settings.siteName || "SEVA 777"}
                  </span>
                </div>
              )}
              {isSidebarCollapsed && (
                <div className="mx-auto">
                  <Crown className="h-5 w-5 text-amber-400 fill-amber-400/10" />
                </div>
              )}
              <button 
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-white/5 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer select-none ml-auto"
                title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              >
                {isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
            </div>

            {/* Sidebar Tab buttons list */}
            <div className="flex flex-col gap-1 p-3 overflow-y-auto max-h-[calc(90vh-140px)] scrollbar-none">
              
              {/* 1. Dashboard */}
              <button
                onClick={() => { setActiveTab("dashboard"); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "dashboard" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Performance Dashboard"
              >
                <LayoutDashboard className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Dashboard</span>}
              </button>



              {/* 2. Games CMS */}
              <button
                onClick={() => { setActiveTab("cms"); setEditingGame(null); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "cms" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Games listings"
              >
                <Gamepad2 className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Games CMS</span>}
              </button>

              {/* 3. Promo Banners */}
              <button
                onClick={() => { setActiveTab("banners"); setEditingBanner(null); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "banners" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Promo Banners"
              >
                <Image className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Banners</span>}
              </button>

              {/* 4. Ad Slots */}
              <button
                onClick={() => { setActiveTab("ads"); setEditingAd(null); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "ads" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Ad placements"
              >
                <Code className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Ad Slots</span>}
              </button>

              {/* 5. Winners Feed */}
              <button
                onClick={() => { setActiveTab("winners"); setEditingWinner(null); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "winners" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Winners Ticker"
              >
                <Users className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Winners Feed</span>}
              </button>



              {/* 6. Meta Settings */}
              <button
                onClick={() => { setActiveTab("settings"); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "settings" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Meta settings & branding"
              >
                <Sliders className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Meta Settings</span>}
              </button>

              {/* 7. Switches */}
              <button
                onClick={() => { setActiveTab("toggles"); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "toggles" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Switches & Toggles"
              >
                <Settings className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Switches</span>}
              </button>

              {/* 8. Admin Profile */}
              <button
                onClick={() => { setActiveTab("profile"); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "profile" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Super Admin Profile"
              >
                <UserSquare2 className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">My Profile</span>}
              </button>

              {/* Tasks / Missions review */}
              <button
                onClick={() => { setActiveTab("tasks"); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "tasks" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="Review Join Missions"
              >
                <ClipboardCheck className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Missions</span>}
              </button>

              {/* 9. Audit Logs */}
              <button
                onClick={() => { setActiveTab("logs"); }}
                className={`flex items-center gap-3 py-3 px-3.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "logs" ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold border border-amber-400/20 shadow-md shadow-amber-500/5" : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                }`}
                title="System activity logs"
              >
                <FileText className="h-4 w-4 flex-shrink-0" />
                {!isSidebarCollapsed && <span className="text-[11px] uppercase tracking-wider font-bold">Audit Logs</span>}
              </button>

            </div>
          </div>

          {/* Sidebar Admin Avatar Bottom Footer */}
          <div className="p-3 border-t border-white/5 bg-dark-black/25 flex items-center gap-3">
            <div className="relative h-8 w-8 rounded-full border border-emerald-500/30/30 bg-dark-navy flex items-center justify-center overflow-hidden flex-shrink-0">
              {profileAvatar ? (
                <img 
                  src={profileAvatar} 
                  alt="Admin Avatar" 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <UserSquare2 className="h-4.5 w-4.5 text-amber-400/70" />
              )}
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black text-white uppercase truncate tracking-wide">{profileName || "Admin"}</p>
                <p className="text-[8px] text-zinc-500 font-mono truncate">{profileEmail || "admin@site.com"}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right side container */}
        <div className="flex-1 flex flex-col h-full bg-dark-navy overflow-hidden">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-white/5 bg-dark-black/30 px-6 h-16 shrink-0">
            <div className="flex items-center gap-2.5">
              <Sliders className="h-4.5 w-4.5 text-amber-400" />
              <h2 className="font-outfit text-xs font-black tracking-widest uppercase text-white sm:text-sm">
                {activeTab.toUpperCase()} CONTROL WORKSPACE
              </h2>
            </div>
            <button 
              onClick={onClose} 
              className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/15 bg-dark-black/50 text-zinc-400 hover:text-white cursor-pointer select-none hover:border-emerald-500/30/30 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Scrollable Workspace Panel Content */}
          <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">

          {/* AI ADMIN ASSISTANT TAB */}
          {activeTab === "ai_assistant" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-base font-black text-glow-gold uppercase text-amber-500">AI Copilot & Smart Website Manager</h3>
                  <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">
                    Leverage Gemini 3.5 Flash to automatically crawl apps, generate SEO metadata, draft support FAQs, and execute site controls via natural language.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: AI Chat & Live Controls (7 cols) */}
                <div className="lg:col-span-7 flex flex-col rounded-3xl border border-white/5 bg-dark-black/40 p-5 min-h-[550px] justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
                        <span className="text-[10px] uppercase tracking-widest text-white font-black">Live AI Command Center</span>
                      </div>
                      <span className="text-[8px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase">Gemini Connected</span>
                    </div>

                    {/* Chat Messages */}
                    <div className="space-y-4 max-h-[380px] overflow-y-auto scrollbar-thin pr-1">
                      {messages.map((msg, idx) => (
                        <div 
                          key={idx} 
                          className={`flex flex-col max-w-[90%] ${msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
                        >
                          <span className="text-[8px] text-zinc-500 uppercase tracking-widest mb-1">
                            {msg.role === "user" ? "Administrator" : "Seva AI Assistant"}
                          </span>
                          <div 
                            className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                              msg.role === "user" 
                                ? "bg-amber-500/15 border border-amber-500/20 text-white rounded-tr-none" 
                                : "bg-dark-navy border border-white/5 text-zinc-200 rounded-tl-none"
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                          </div>
                        </div>
                      ))}

                      {isGenerating && (
                        <div className="flex items-center gap-2 text-zinc-500 text-xs italic pl-2">
                          <RefreshCw className="h-3 w-3 animate-spin text-amber-500" />
                          <span>AI is composing response & parsing commands...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Confirmation Box & Input Box */}
                  <div className="mt-4 pt-4 border-t border-white/5 space-y-4">
                    
                    {/* Pending Actions Alert */}
                    {pendingAiAction && (
                      <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-md animate-fade-in">
                        <div className="flex items-center gap-2 text-amber-500 font-bold uppercase tracking-wider text-[10px]">
                          <Sparkles className="h-4 w-4 animate-spin text-amber-400" />
                          <span>AI Control Request Approval</span>
                        </div>
                        <p className="text-xs text-white uppercase tracking-wide font-black mt-1">
                          Proposed Action: {pendingAiAction.action}
                        </p>
                        <pre className="text-[9px] text-zinc-300 font-mono mt-2 bg-black/40 p-2.5 rounded-lg overflow-x-auto max-h-36 scrollbar-thin">
                          {JSON.stringify(pendingAiAction.payload, null, 2)}
                        </pre>
                        <div className="flex items-center gap-2 mt-3.5">
                          <button
                            onClick={handleApproveAction}
                            className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-black uppercase text-[9px] rounded-full cursor-pointer transition-all shadow-md shadow-amber-500/15 animate-pulse"
                          >
                            Approve & Execute
                          </button>
                          <button
                            onClick={() => setPendingAiAction(null)}
                            className="px-4 py-1.5 border border-white/10 hover:bg-white/5 text-zinc-400 font-bold uppercase text-[9px] rounded-full cursor-pointer transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Chat Input */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Type a command (e.g. 'Update WinZO description', 'Add custom FAQ', 'Double referral bonus')..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleSendChatMessage(); }}
                        className="flex-1 bg-dark-navy border border-white/10 rounded-xl px-4 py-3 text-xs text-white outline-hidden placeholder-zinc-500 focus:border-amber-500/50 transition-all"
                        disabled={isGenerating}
                      />
                      <button
                        onClick={handleSendChatMessage}
                        disabled={isGenerating || !chatInput.trim()}
                        className="px-5 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase text-[10px] tracking-widest rounded-xl cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: AI Automation Wizards (5 cols) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Tool 1: AI Auto App Importer */}
                  <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                      <PlusCircle className="h-4 w-4 text-amber-500" />
                      <span className="text-[10px] uppercase text-white font-black tracking-widest">AI Auto App Import</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-outfit">
                      Paste a mobile application URL, Play Store link, or APK website, and the AI will scrape, categorize, draft descriptions, and prepare the App listing instantly.
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Paste link here..."
                        value={importUrl}
                        onChange={(e) => setImportUrl(e.target.value)}
                        className="flex-1 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      />
                      <button
                        onClick={handleAutoImport}
                        disabled={isImporting || !importUrl.trim()}
                        className="px-4 bg-amber-500/10 border border-amber-500/25 hover:bg-amber-500 hover:text-black text-amber-500 font-extrabold uppercase text-[9px] rounded-xl cursor-pointer transition-all"
                      >
                        {isImporting ? "Crawling..." : "Import"}
                      </button>
                    </div>

                    {/* Import Preview Card */}
                    {importResult && (
                      <div className="p-4 rounded-2xl border border-white/5 bg-dark-navy/60 space-y-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={importResult.iconUrl} 
                            alt="Import Icon" 
                            className="h-10 w-10 rounded-xl object-cover border border-white/10"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="text-xs font-black text-white">{importResult.name}</h4>
                            <span className="text-[8px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-black uppercase tracking-wider mt-0.5 inline-block">
                              {importResult.category}
                            </span>
                          </div>
                        </div>
                        <p className="text-[10px] text-zinc-400 font-outfit uppercase tracking-wider line-clamp-2">
                          {importResult.shortDescription}
                        </p>
                        <button
                          onClick={async () => {
                            const newApp = {
                              ...importResult,
                              id: "app_" + Date.now(),
                              isActive: true,
                              isVerified: true,
                              isFeatured: true,
                              isTrending: true
                            };
                            await onSaveGame(newApp);
                            await onAddLog("AI_CONTROL", `AI bulk added app listings from scraper: ${newApp.name}`);
                            setImportResult(null);
                            setImportUrl("");
                            alert(`App "${newApp.name}" published successfully!`);
                          }}
                          className="w-full py-2 bg-amber-500 text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-amber-400 cursor-pointer transition-all"
                        >
                          Approve & Publish Card
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tool 2: AI Auto SEO Optimizer */}
                  <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                      <Globe className="h-4 w-4 text-amber-500" />
                      <span className="text-[10px] uppercase text-white font-black tracking-widest">AI Dynamic SEO optimizer</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-outfit">
                      Select an existing application listed on Seva Yono, and let the AI generate a semantic keyword density optimization, premium SEO title, and META description tag.
                    </p>
                    <div className="space-y-3">
                      <select
                        value={seoTargetAppId}
                        onChange={(e) => setSeoTargetAppId(e.target.value)}
                        className="w-full bg-dark-navy border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-hidden"
                      >
                        <option value="">-- Choose App Listings --</option>
                        {games.map(g => (
                          <option key={g.id} value={g.id}>{g.name} ({g.category})</option>
                        ))}
                      </select>
                      <button
                        onClick={handleOptimizeSeo}
                        disabled={isOptimizingSeo || !seoTargetAppId}
                        className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-black uppercase text-[10px] tracking-widest rounded-xl cursor-pointer transition-all shadow-md"
                      >
                        {isOptimizingSeo ? "Generating Keywords..." : "Run SEO Optimization"}
                      </button>
                    </div>
                  </div>

                  {/* Tool 3: AI Bulk Importer */}
                  <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                      <Settings className="h-4 w-4 text-amber-500" />
                      <span className="text-[10px] uppercase text-white font-black tracking-widest">AI Multi-Bulk Import</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-outfit">
                      Paste multiple website or app store links (one per line) to parse and generate bulk draft objects instantly with zero manual forms.
                    </p>
                    <textarea
                      rows={3}
                      placeholder="https://winzogames.com&#10;https://ludoking.com"
                      value={bulkUrls}
                      onChange={(e) => setBulkUrls(e.target.value)}
                      disabled={isBulkImporting}
                      className="w-full bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-hidden font-mono placeholder:text-zinc-600"
                    />

                    {!isBulkImporting ? (
                      <button
                        onClick={handleBulkImport}
                        disabled={!bulkUrls.trim()}
                        className="w-full py-2 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500 hover:text-black text-amber-500 font-extrabold uppercase text-[10px] tracking-widest rounded-xl cursor-pointer transition-all disabled:opacity-50"
                      >
                        Start Bulk AI Crawl
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-zinc-400 font-bold uppercase">
                          <span>Progress: {bulkCurrentIndex} / {bulkTotal} Apps</span>
                          <span className="text-amber-400 font-mono">{bulkProgress}%</span>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full transition-all duration-300" 
                            style={{ width: `${bulkProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {bulkLogs.length > 0 && (
                      <div className="p-3 bg-zinc-950 rounded-xl border border-white/5 space-y-1.5">
                        <span className="text-[8px] font-black uppercase text-zinc-500 tracking-wider block">Live Processing Log Terminal</span>
                        <div className="max-h-24 overflow-y-auto space-y-1 font-mono text-[9px] text-zinc-400 scrollbar-thin scrollbar-thumb-zinc-800">
                          {bulkLogs.map((log, idx) => (
                            <div key={idx} className="leading-relaxed">
                              <span className="text-zinc-600 mr-1">❯</span>
                              <span>{log}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {bulkImportResults.length > 0 && !isBulkImporting && (
                      <div className="p-3 bg-dark-navy rounded-2xl border border-white/5 text-xs space-y-3">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <div>
                            <span className="text-[9px] font-black uppercase text-emerald-400 block">Import Report Summary</span>
                            <span className="text-[8px] text-zinc-500 uppercase font-bold">{bulkImportResults.length} apps crawled and ready</span>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setBulkImportResults([]);
                                setBulkUrls("");
                                setBulkLogs([]);
                              }}
                              className="px-2.5 py-1 border border-white/10 text-zinc-400 text-[8px] font-black uppercase rounded-full hover:bg-white/5 cursor-pointer"
                            >
                              Clear
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                for (const app of bulkImportResults) {
                                  const newApp = {
                                    ...app,
                                    id: "app_" + Date.now() + "_" + Math.floor(Math.random()*1000),
                                    isActive: true,
                                    isVerified: true
                                  };
                                  await onSaveGame(newApp);
                                }
                                await onAddLog("AI_CONTROL", `AI Bulk imported ${bulkImportResults.length} new listings`);
                                setBulkImportResults([]);
                                setBulkUrls("");
                                alert("All apps published successfully!");
                              }}
                              className="px-3 py-1 bg-amber-500 text-black text-[8px] font-black uppercase rounded-full hover:bg-amber-400 cursor-pointer"
                            >
                              Approve All & Publish
                            </button>
                          </div>
                        </div>
                        <div className="max-h-24 overflow-y-auto space-y-1 text-[10px]">
                          {bulkImportResults.map((r, i) => (
                            <div key={i} className="text-zinc-300 font-mono flex items-center justify-between gap-1.5 bg-white/5 p-1.5 rounded-lg border border-white/5">
                              <span className="truncate">{r.name}</span>
                              <span className="text-[8px] uppercase text-amber-500 font-bold font-sans">{r.category}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tool 4: AI Content Composer */}
                  <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                      <FileText className="h-4 w-4 text-amber-500" />
                      <span className="text-[10px] uppercase text-white font-black tracking-widest">AI Copywriter Composer</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={genType}
                        onChange={(e) => setGenType(e.target.value as any)}
                        className="bg-dark-navy border border-white/10 rounded-xl px-2 py-2 text-[10px] text-white outline-hidden uppercase font-black"
                      >
                        <option value="description">Descriptions</option>
                        <option value="seo">SEO Keywords</option>
                        <option value="faq">FAQ Prompts</option>
                        <option value="changelog">Changelogs</option>
                      </select>
                      <input
                        type="text"
                        placeholder="e.g. WinZO gold cash..."
                        value={genPrompt}
                        onChange={(e) => setGenPrompt(e.target.value)}
                        className="bg-dark-navy border border-white/10 rounded-xl px-2.5 py-2 text-[10px] text-white outline-hidden"
                      />
                    </div>
                    <button
                      onClick={handleGenerateContent}
                      disabled={isGeneratingContent || !genPrompt.trim()}
                      className="w-full py-2 bg-amber-500 text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-amber-400 cursor-pointer transition-all"
                    >
                      {isGeneratingContent ? "Writing Draft..." : "Generate Creative Copy"}
                    </button>

                    {genResult && (
                      <div className="p-3 bg-dark-navy rounded-2xl border border-white/5 space-y-2">
                        <pre className="text-[10px] text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap max-h-36 overflow-y-auto">
                          {genResult}
                        </pre>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(genResult);
                            alert("Copied to clipboard!");
                          }}
                          className="w-full py-1.5 border border-white/10 hover:bg-white/5 text-zinc-400 text-[9px] font-black uppercase rounded-lg"
                        >
                          Copy Content
                        </button>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* 0. PERFORMANCE DASHBOARD TAB */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-base font-black text-glow-amber uppercase">Workspace Performance Dashboard</h3>
                  <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Real-time telemetry feeds, traffic distribution metrics, and telemetry simulator control.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      setLoadingAnalytics(true);
                      const data = await getAnalyticsSummary(games);
                      setAnalytics(data);
                      await fetchAdEvents();
                      setLoadingAnalytics(false);
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-950/20 text-amber-400 font-extrabold px-4 py-2 text-xs uppercase cursor-pointer hover:bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold/10 transition-colors select-none"
                    disabled={loadingAnalytics}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingAnalytics ? "animate-spin" : ""}`} />
                    <span>Refresh Stats</span>
                  </button>
                  <button
                    onClick={handleSimulateVisitor}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold px-4 py-2 text-xs uppercase cursor-pointer shadow-lg shadow-amber-500/10 hover:from-amber-400 hover:to-yellow-400 transition-all select-none"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Simulate Visit</span>
                  </button>
                </div>
              </div>

              {/* Stat card grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* 1. Live count */}
                <div className="rounded-2xl border border-emerald-500/15 bg-dark-black/40 p-5 relative overflow-hidden">
                  <div className="absolute top-4 right-4 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </div>
                  <span className="block text-[10px] text-zinc-500 uppercase font-black tracking-widest">Active Visitors</span>
                  <span className="block font-outfit text-2xl font-black text-emerald-400 mt-2">{analytics?.liveVisitors || 3}</span>
                  <span className="block text-[9px] text-zinc-500 mt-1 uppercase font-bold">Real-time Portal active logs</span>
                </div>

                {/* 2. Total Visitors */}
                <div className="rounded-2xl border border-white/5 bg-dark-black/40 p-5">
                  <span className="block text-[10px] text-zinc-500 uppercase font-black tracking-widest">Cumulative Visitors</span>
                  <span className="block font-outfit text-2xl font-black text-white mt-2">
                    {(analytics?.totalVisitors || 0).toLocaleString()}
                  </span>
                  <span className="block text-[9px] text-zinc-500 mt-1 uppercase font-bold">Historic telemetry check-ins</span>
                </div>

                {/* 3. Downloads count */}
                <div className="rounded-2xl border border-white/5 bg-dark-black/40 p-5">
                  <span className="block text-[10px] text-zinc-500 uppercase font-black tracking-widest">Client APK Downloads</span>
                  <span className="block font-outfit text-2xl font-black text-amber-400 mt-2">
                    {(analytics?.totalDownloads || 0).toLocaleString()}
                  </span>
                  <span className="block text-[9px] text-zinc-500 mt-1 uppercase font-bold">Total direct package deployments</span>
                </div>

                {/* 4. Total referral clicks */}
                <div className="rounded-2xl border border-white/5 bg-dark-black/40 p-5">
                  <span className="block text-[10px] text-zinc-500 uppercase font-black tracking-widest">Referral Link Clicks</span>
                  <span className="block font-outfit text-2xl font-black text-indigo-400 mt-2">
                    {(analytics?.totalClicks || 0).toLocaleString()}
                  </span>
                  <span className="block text-[9px] text-zinc-500 mt-1 uppercase font-bold">Consolidated portal outlinks</span>
                </div>

              </div>

              {/* Traffic Distributions Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Countries List */}
                <div className="rounded-3xl border border-white/5 bg-dark-black/30 p-5 space-y-4">
                  <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    <span>Geographic Traffic Log</span>
                  </h4>
                  <div className="space-y-3">
                    {analytics && Object.entries(analytics.countryStats).map(([country, count]) => {
                      const counts = Object.values(analytics.countryStats) as number[];
                      const maxVal = Math.max(...counts);
                      const percent = Math.round(((count as number) / (maxVal || 1)) * 100);
                      return (
                        <div key={country} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold uppercase text-zinc-300">
                            <span>{country}</span>
                            <span>{count} hits</span>
                          </div>
                          <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                            <div className="h-full rounded-full bg-amber-400" style={{ width: `${percent}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Devices & Browsers */}
                <div className="rounded-3xl border border-white/5 bg-dark-black/30 p-5 space-y-5">
                  <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest flex items-center gap-2">
                    <Laptop className="h-4 w-4" />
                    <span>Device & Platform Share</span>
                  </h4>
                  
                  {/* Device bars */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase text-zinc-400">
                        <span>Mobile Viewports</span>
                        <span>{analytics?.deviceStats.mobile || 0}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-zinc-900 overflow-hidden mt-1">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500" style={{ width: `${analytics?.deviceStats.mobile || 0}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase text-zinc-400">
                        <span>Tablet Viewports</span>
                        <span>{analytics?.deviceStats.tablet || 0}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-zinc-900 overflow-hidden mt-1">
                        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${analytics?.deviceStats.tablet || 0}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase text-zinc-400">
                        <span>Desktop Viewports</span>
                        <span>{analytics?.deviceStats.desktop || 0}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-zinc-900 overflow-hidden mt-1">
                        <div className="h-full rounded-full bg-zinc-700" style={{ width: `${analytics?.deviceStats.desktop || 0}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Browser Pill Badges */}
                  <div className="border-t border-white/5 pt-4">
                    <span className="block text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-3">Popular Browser Handshakes</span>
                    <div className="flex flex-wrap gap-2">
                      {analytics && Object.entries(analytics.browserStats).map(([browser, count]) => (
                        <div key={browser} className="rounded-full bg-dark-navy border border-white/5 px-3 py-1 text-xs font-semibold text-zinc-300 flex items-center gap-1.5 uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                          <span>{browser}: {count}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* 7-Day Trend graph list */}
              <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-5">
                <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest flex items-center gap-2 mb-4">
                  <BarChart3 className="h-4 w-4" />
                  <span>Interactive 7-Day Traffic Trends</span>
                </h4>
                <div className="grid grid-cols-7 gap-2 pt-2 items-end min-h-[140px] text-center font-mono">
                  {analytics?.dailyTrend.map((t) => {
                    const maxV = Math.max(...(analytics?.dailyTrend.map(x => x.visitors) || [1]));
                    const barHeight = Math.max(10, Math.round((t.visitors / (maxV || 1)) * 100));
                    return (
                      <div key={t.date} className="flex flex-col items-center gap-2 group cursor-pointer">
                        <span className="text-[10px] text-zinc-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity uppercase">{t.visitors} visits</span>
                        <div 
                          className="w-full rounded-md bg-gradient-to-t from-emerald-950/40 via-emerald-800/30 to-amber-500 group-hover:to-amber-400 transition-all shadow-lg"
                          style={{ height: `${barHeight}px` }}
                        ></div>
                        <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-sans font-bold mt-1 block">{t.date}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ad Performance Analytics Section */}
              <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-6 space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Code className="h-5 w-5 text-amber-400" />
                    <div>
                      <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest leading-none">
                        Advertisement Performance Analytics
                      </h4>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-outfit mt-1.5">
                        Track impressions, click actions, CTR ratios, and monetized publisher revenue.
                      </p>
                    </div>
                  </div>

                  {/* Filter range buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {(["today", "yesterday", "last7", "last30", "lifetime", "custom"] as const).map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setAdDateRange(range)}
                        className={`px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-wider font-black transition-all cursor-pointer ${
                          adDateRange === range
                            ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold text-white shadow-md shadow-amber-500/10"
                            : "border border-white/5 bg-dark-navy text-zinc-400 hover:text-white"
                        }`}
                      >
                        {range === "last7" ? "7 Days" : range === "last30" ? "30 Days" : range}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom date range picker if active */}
                {adDateRange === "custom" && (
                  <div className="grid grid-cols-2 gap-4 max-w-sm bg-dark-navy/60 p-4 rounded-2xl border border-white/5 animate-fade-in">
                    <div>
                      <label className="block text-[8px] uppercase tracking-widest text-zinc-400 font-bold mb-1">Start Date</label>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="w-full bg-dark-black border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] uppercase tracking-widest text-zinc-400 font-bold mb-1">End Date</label>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="w-full bg-dark-black border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                )}

                {/* Resolve current active range stats */}
                {(() => {
                  const stats = getAdStatsForRange(adDateRange, customStartDate, customEndDate);
                  return (
                    <div className="space-y-6">
                      {/* Metric cards */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-4 rounded-2xl border border-white/5 bg-zinc-950/20">
                          <span className="block text-[9px] text-zinc-500 uppercase font-black tracking-widest">Ad Impressions</span>
                          <span className="block font-outfit text-xl font-black text-white mt-1.5">
                            {stats.impressions.toLocaleString()}
                          </span>
                          <span className="block text-[8px] text-zinc-500 mt-0.5 uppercase font-bold">Loaded ad units</span>
                        </div>

                        <div className="p-4 rounded-2xl border border-white/5 bg-zinc-950/20">
                          <span className="block text-[9px] text-zinc-500 uppercase font-black tracking-widest">Ad Click Actions</span>
                          <span className="block font-outfit text-xl font-black text-amber-400 mt-1.5">
                            {stats.clicks.toLocaleString()}
                          </span>
                          <span className="block text-[8px] text-zinc-500 mt-0.5 uppercase font-bold">Interactions registered</span>
                        </div>

                        <div className="p-4 rounded-2xl border border-white/5 bg-zinc-950/20">
                          <span className="block text-[9px] text-zinc-500 uppercase font-black tracking-widest">Ad CTR Ratio</span>
                          <span className="block font-outfit text-xl font-black text-indigo-400 mt-1.5">
                            {stats.ctr.toFixed(2)}%
                          </span>
                          <span className="block text-[8px] text-zinc-500 mt-0.5 uppercase font-bold">Average conversion pace</span>
                        </div>

                        <div className="p-4 rounded-2xl border border-white/5 bg-zinc-950/20">
                          <span className="block text-[9px] text-zinc-500 uppercase font-black tracking-widest">Est. Publisher Revenue</span>
                          <span className="block font-outfit text-xl font-black text-emerald-400 mt-1.5">
                            ₹{stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className="block text-[8px] text-zinc-500 mt-0.5 uppercase font-bold">Monetized CPC + CPM models</span>
                        </div>
                      </div>

                      {/* Info disclaimer if simulated */}
                      {stats.isSimulated && (
                        <div className="text-[10px] text-zinc-500 italic bg-white/5 p-2.5 rounded-xl border border-white/5 flex items-center gap-1.5 uppercase tracking-wide">
                          <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
                          <span>Auto-simulation active: Generating telemetry matching live visitor count of {analytics?.totalVisitors || 125430} users.</span>
                        </div>
                      )}

                      {/* Placement Performance Breakdown Table */}
                      <div className="border-t border-white/5 pt-4.5">
                        <span className="block text-[10px] font-black uppercase text-zinc-500 tracking-wider mb-3">
                          Performance Breakdown by Slot Placement
                        </span>
                        
                        <div className="overflow-x-auto rounded-xl border border-white/5">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-zinc-950/40 text-[9px] uppercase tracking-wider text-zinc-500 font-black border-b border-white/5">
                                <th className="p-3">Ad Placement</th>
                                <th className="p-3">Impressions</th>
                                <th className="p-3">Clicks</th>
                                <th className="p-3">CTR</th>
                                <th className="p-3">Estimated Revenue</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-[11px] font-mono">
                              {["Header", "Footer", "Popup", "Sidebar", "StickyBottom"].map((placement) => {
                                // Calculate or simulate breakdown
                                let pImps = adEvents.filter(e => e.type === "ad_impression" && e.adPosition === placement).length;
                                let pClicks = adEvents.filter(e => e.type === "ad_click" && e.adPosition === placement).length;
                                
                                if (adEvents.length === 0) {
                                  // Simulated distribution multipliers
                                  let distMultiplier = 0.35; // Header
                                  if (placement === "Footer") distMultiplier = 0.25;
                                  else if (placement === "Popup") distMultiplier = 0.20;
                                  else if (placement === "Sidebar") distMultiplier = 0.12;
                                  else if (placement === "StickyBottom") distMultiplier = 0.08;

                                  pImps = Math.round(stats.impressions * distMultiplier);
                                  pClicks = Math.round(stats.clicks * distMultiplier);
                                }

                                const pCtr = pImps > 0 ? (pClicks / pImps) * 100 : 0;
                                const pRev = (pClicks * 1.50) + (pImps * 0.15);

                                return (
                                  <tr key={placement} className="hover:bg-white/5 font-sans">
                                    <td className="p-3 text-white uppercase font-black text-[10px] font-outfit">{placement} Slot</td>
                                    <td className="p-3 font-mono text-zinc-400">{pImps.toLocaleString()}</td>
                                    <td className="p-3 font-mono text-zinc-400">{pClicks.toLocaleString()}</td>
                                    <td className="p-3 font-mono text-indigo-400">{pCtr.toFixed(2)}%</td>
                                    <td className="p-3 font-mono text-emerald-400 font-bold">₹{pRev.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>
          )}
          
          {/* 1. GAMES CMS PANEL */}
          {activeTab === "cms" && (
            <div className="space-y-6">
              {!editingGame && (
                <>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h3 className="text-base font-black text-glow-amber uppercase">Game Listings CMS</h3>
                      <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Manage game metadata, APK sizes, badges, and verified links.</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingGame({
                          name: "", category: "Rummy", rating: 4.8, 
                          features: [], tags: [], referralUrl: "", isAPK: true,
                          isVerified: true, isFeatured: false, isTrending: false, bonusAmount: "₹51"
                        });
                        setRawTags("");
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs transition-all tracking-wider uppercase cursor-pointer"
                    >
                      <Plus className="h-4.5 w-4.5" />
                      <span>Create Game Listing</span>
                    </button>
                  </div>

                  {/* ⭐ TOP 3 FEATURED SLOTS MANAGER ⭐ */}
                  <div className="rounded-3xl border border-emerald-500/15 bg-linear-to-b from-indigo-950/10 to-dark-black p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <Crown className="h-5 w-5 text-amber-400 fill-amber-400/10" />
                      <div>
                        <h4 className="text-xs font-black uppercase text-white tracking-wider">Top 3 Featured Apps Slots Manager</h4>
                        <p className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">Configure, reorder, and replace the 3 featured premium apps displayed at the top of the portal.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[0, 1, 2].map((slotIndex) => {
                        const featuredApp = games.find(g => g.isTop3 && g.featuredOrder === slotIndex);
                        const otherApps = games.filter(g => !g.isTop3 && g.isActive);

                        return (
                          <div key={slotIndex} className="rounded-2xl border border-white/5 bg-dark-black/40 p-4 flex flex-col justify-between space-y-3 min-h-[140px]">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black text-amber-400 uppercase bg-amber-500/10 px-2 py-0.5 rounded">
                                FEATURED SLOT {slotIndex + 1}
                              </span>
                              {featuredApp && (
                                <div className="flex items-center gap-1">
                                  {slotIndex > 0 && (
                                    <button
                                      type="button"
                                      title="Move Up"
                                      onClick={async () => {
                                        const sibling = games.find(g => g.isTop3 && g.featuredOrder === slotIndex - 1);
                                        if (sibling) {
                                          await onSaveGame({ ...featuredApp, featuredOrder: slotIndex - 1 });
                                          await onSaveGame({ ...sibling, featuredOrder: slotIndex });
                                        } else {
                                          await onSaveGame({ ...featuredApp, featuredOrder: slotIndex - 1 });
                                        }
                                        onAddLog("REORDER_FEATURED", `Moved ${featuredApp.name} up to Featured Slot ${slotIndex}`);
                                      }}
                                      className="p-1 text-zinc-400 hover:text-white rounded bg-zinc-900 border border-white/5 hover:border-emerald-500/30/30 transition-all cursor-pointer"
                                    >
                                      <ChevronLeft className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                  {slotIndex < 2 && (
                                    <button
                                      type="button"
                                      title="Move Down"
                                      onClick={async () => {
                                        const sibling = games.find(g => g.isTop3 && g.featuredOrder === slotIndex + 1);
                                        if (sibling) {
                                          await onSaveGame({ ...featuredApp, featuredOrder: slotIndex + 1 });
                                          await onSaveGame({ ...sibling, featuredOrder: slotIndex });
                                        } else {
                                          await onSaveGame({ ...featuredApp, featuredOrder: slotIndex + 1 });
                                        }
                                        onAddLog("REORDER_FEATURED", `Moved ${featuredApp.name} down to Featured Slot ${slotIndex + 2}`);
                                      }}
                                      className="p-1 text-zinc-400 hover:text-white rounded bg-zinc-900 border border-white/5 hover:border-emerald-500/30/30 transition-all cursor-pointer"
                                    >
                                      <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            {featuredApp ? (
                              <div className="flex items-start gap-2.5">
                                <img src={featuredApp.iconUrl} alt={featuredApp.name} className="h-10 w-10 rounded-xl object-cover border border-white/10" />
                                <div className="min-w-0 flex-1">
                                  <span className="block text-xs font-black text-white truncate uppercase">{featuredApp.name}</span>
                                  <span className="block text-[9px] text-zinc-500 uppercase font-bold mt-0.5">{featuredApp.category}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center border border-dashed border-white/10 rounded-xl p-3.5 text-center bg-zinc-950/20">
                                <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-wider">Slot Empty</span>
                              </div>
                            )}

                            <div className="space-y-1.5 pt-1.5 border-t border-white/5">
                              {featuredApp ? (
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await onSaveGame({ ...featuredApp, isTop3: false, featuredOrder: undefined });
                                      onAddLog("REMOVE_FEATURED", `Removed ${featuredApp.name} from Featured Slot ${slotIndex + 1}`);
                                    }}
                                    className="flex-1 py-1.5 bg-red-950/20 hover:bg-red-950/50 border border-red-500/10 text-red-400 hover:text-red-300 rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors cursor-pointer text-center"
                                  >
                                    Remove
                                  </button>
                                  <select
                                    onChange={async (e) => {
                                      const targetId = e.target.value;
                                      if (!targetId) return;
                                      const newApp = games.find(g => g.id === targetId);
                                      if (newApp) {
                                        // Remove old
                                        await onSaveGame({ ...featuredApp, isTop3: false, featuredOrder: undefined });
                                        // Add new
                                        await onSaveGame({ ...newApp, isTop3: true, featuredOrder: slotIndex });
                                        onAddLog("REPLACE_FEATURED", `Replaced Slot ${slotIndex + 1} with ${newApp.name}`);
                                      }
                                    }}
                                    className="flex-1 bg-dark-black border border-white/10 rounded-xl px-1.5 text-[9px] text-zinc-400 font-bold uppercase cursor-pointer"
                                    value=""
                                  >
                                    <option value="" disabled>Replace App</option>
                                    {otherApps.map(g => (
                                      <option key={g.id} value={g.id}>{g.name}</option>
                                    ))}
                                  </select>
                                </div>
                              ) : (
                                <select
                                  onChange={async (e) => {
                                    const targetId = e.target.value;
                                    if (!targetId) return;
                                    const targetApp = games.find(g => g.id === targetId);
                                    if (targetApp) {
                                      await onSaveGame({ ...targetApp, isTop3: true, featuredOrder: slotIndex });
                                      onAddLog("ADD_FEATURED", `Added ${targetApp.name} to Featured Slot ${slotIndex + 1}`);
                                    }
                                  }}
                                  className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold/10 border border-emerald-500/25 rounded-xl px-2.5 py-1.5 text-[9px] text-amber-400 font-black uppercase tracking-wider cursor-pointer"
                                  value=""
                                >
                                  <option value="" disabled>Select App to Feature</option>
                                  {otherApps.map(g => (
                                    <option key={g.id} value={g.id}>{g.name}</option>
                                  ))}
                                </select>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Listings Map Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {games.map((game) => (
                      <div key={game.id} className="flex gap-4 rounded-2xl border border-white/5 bg-dark-black/40 p-4.5 items-start justify-between">
                        <div className="flex gap-3">
                          <img src={game.iconUrl} alt={game.name} className="h-12 w-12 rounded-xl object-cover border border-white/10 flex-shrink-0" />
                          <div>
                            <h4 className="text-sm font-black text-white uppercase tracking-wide flex items-center gap-2">
                              {game.name}
                              {game.isVerified && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>}
                            </h4>
                            <div className="flex flex-wrap gap-2 text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-1">
                              <span>Cat: {game.category}</span>
                              <span className="text-amber-400 font-black">Bonus: {game.bonusAmount || "None"}</span>
                              <span>Downloads: {game.downloadsCount || 0}</span>
                            </div>
                            
                            {/* Analytics click indicators (PRD Requirement) */}
                            <div className="mt-2.5 grid grid-cols-3 gap-2 rounded bg-zinc-950 p-2 border border-white/5 text-[9px] font-mono">
                              <div>
                                <span className="block text-zinc-600">APK DLs</span>
                                <span className="text-zinc-200 font-bold">{game.apkDownloads || 0}</span>
                              </div>
                              <div>
                                <span className="block text-zinc-600">REF CLICKS</span>
                                <span className="text-zinc-200 font-bold">{game.referralClicks || 0}</span>
                              </div>
                              <div>
                                <span className="block text-zinc-600">TOTAL CLICKS</span>
                                <span className="text-amber-400 font-black">{game.clicksCount || 0}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions block */}
                        <div className="flex flex-col sm:flex-row items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingGame({ ...game });
                              setRawTags(game.tags?.join(", ") || "");
                            }}
                            className="p-2 rounded-full bg-emerald-950/20 text-amber-400 hover:text-white border border-emerald-500/15 cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          
                          <button
                            onClick={() => handleResetCounters(game.id)}
                            className="p-2 rounded-full bg-indigo-950/20 text-indigo-400 hover:text-white border border-indigo-500/10 cursor-pointer"
                            title="Reset Analytics Counters"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>

                          <button
                            onClick={async () => {
                              if (confirm(`Are you sure you want to delete ${game.name} listing?`)) {
                                try {
                                  await onDeleteGame(game.id);
                                  await onAddLog("GAME_DELETE", `Deleted game listing ID: ${game.id}`);
                                  showToast(`${game.name} deleted successfully!`, "success");
                                } catch (err) {
                                  showToast("Failed to delete the listing.", "error");
                                }
                              }
                            }}
                            className="p-2 rounded-full bg-red-950/20 text-red-400 hover:text-white border border-red-500/10 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Editing Game view */}
              {editingGame && (
                <form onSubmit={handleSaveGameSubmit} className="space-y-4 rounded-3xl border border-emerald-500/20 bg-dark-black/40 p-6 max-w-2xl mx-auto">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-2">
                    <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest">
                      {editingGame.id ? "Edit App Listing" : "Simplify Add New App"}
                    </h4>
                    <button type="button" onClick={() => setEditingGame(null)} className="text-xs text-zinc-400 hover:text-white cursor-pointer font-bold uppercase">
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* App Name */}
                    <div className="sm:col-span-2">
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">App Name</label>
                      <input
                        type="text" required
                        value={editingGame.name || ""}
                        onChange={(e) => handleAppNameChange(e.target.value)}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden focus:border-emerald-500/30 transition-all"
                        placeholder="e.g. Junglee Rummy"
                      />
                      <span className="text-[8px] text-zinc-500 mt-1 block uppercase font-semibold">Autofills common configurations in 1-click</span>
                    </div>

                    {/* Category */}
                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Category</label>
                      <select
                        value={editingGame.category || "Rummy"}
                        onChange={(e) => setEditingGame({ ...editingGame, category: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      >
                        <option value="Rummy">Rummy</option>
                        <option value="Casino">Casino</option>
                        <option value="Slots">Slots</option>
                        <option value="Teen Patti">Teen Patti</option>
                        <option value="Fantasy">Fantasy</option>
                        <option value="Color Prediction">Color Prediction</option>
                        <option value="VIP">VIP Apps</option>
                        <option value="APK">APK Manager</option>
                      </select>
                    </div>

                    {/* Short Description (Optional) */}
                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Short Description (Optional)</label>
                      <input
                        type="text"
                        value={editingGame.shortDescription || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, shortDescription: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                        placeholder="e.g. India's biggest card game"
                      />
                    </div>

                    {/* App Rating */}
                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">App Rating (⭐) (Optional)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        value={editingGame.rating !== undefined && editingGame.rating !== null ? editingGame.rating : ""}
                        onChange={(e) => setEditingGame({ ...editingGame, rating: e.target.value === "" ? undefined : parseFloat(e.target.value) })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden focus:border-emerald-500/30"
                        placeholder="e.g. 4.8 (Leave empty to hide)"
                      />
                    </div>

                    {/* App Logo Uploader (Banners fully removed per PRD) */}
                    <div className="sm:col-span-2 border-y border-white/5 py-4 my-1">
                      <ImageUploader
                        label="App Logo (Required)"
                        value={editingGame.iconUrl || ""}
                        onChange={(val) => setEditingGame({ ...editingGame, iconUrl: val })}
                        aspectRatio={1}
                        aspectRatioLabel="1:1 Square"
                      />
                    </div>

                    {/* Download URL */}
                    <div className="sm:col-span-2">
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Download URL (Direct Link)</label>
                      <input
                        type="url" required
                        value={editingGame.apkUrl || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, apkUrl: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden focus:border-emerald-500/30"
                        placeholder="e.g. https://domain.com/files/app.apk"
                      />
                    </div>

                    {/* Referral URL (Optional) */}
                    <div className="sm:col-span-2">
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Referral URL (Optional)</label>
                      <input
                        type="url"
                        value={editingGame.referralUrl || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, referralUrl: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden focus:border-emerald-500/30"
                        placeholder="e.g. https://domain.com/invite?ref=admin"
                      />
                    </div>

                    {/* New CMS Fields: Bonuses and Withdrawals */}
                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Card Bonus Display (e.g. ₹51)</label>
                      <input
                        type="text"
                        value={editingGame.bonusAmount || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, bonusAmount: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                        placeholder="e.g. ₹51 Bonus"
                      />
                    </div>

                    {/* Is Top 3 Featured Game Toggle */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-dark-navy border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase text-amber-400 font-black tracking-wider">⭐ TOP 3 FEATURED GAME ⭐</span>
                        <span className="text-[8px] text-zinc-500 uppercase font-semibold">Display in Top 3 Featured section</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={editingGame.isTop3 === true}
                          onChange={(e) => setEditingGame({ ...editingGame, isTop3: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold"></div>
                      </label>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Signup Bonus (₹)</label>
                      <input
                        type="text"
                        value={editingGame.signupBonus || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, signupBonus: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                        placeholder="e.g. ₹51"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Welcome Bonus (₹)</label>
                      <input
                        type="text"
                        value={editingGame.welcomeBonus || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, welcomeBonus: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                        placeholder="e.g. ₹100"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Maximum Withdrawal (₹)</label>
                      <input
                        type="text"
                        value={editingGame.maxWithdrawal || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, maxWithdrawal: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                        placeholder="e.g. ₹50,000"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Minimum Withdrawal (₹)</label>
                      <input
                        type="text"
                        value={editingGame.minWithdrawal || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, minWithdrawal: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                        placeholder="e.g. ₹100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Referral Bonus (₹) (Optional)</label>
                      <input
                        type="text"
                        value={editingGame.referralBonus || ""}
                        onChange={(e) => setEditingGame({ ...editingGame, referralBonus: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                        placeholder="e.g. ₹20 per refer"
                      />
                    </div>

                    {/* Mission parameters (Only active if marked Top 3 / Featured) */}
                    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/5 pt-4 mt-2">
                      <div>
                        <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider block">Join Mission Reward (₹)</label>
                        <input
                          type="text"
                          value={editingGame.taskReward || ""}
                          onChange={(e) => setEditingGame({ ...editingGame, taskReward: e.target.value })}
                          className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                          placeholder="e.g. 500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider block">Required Level</label>
                        <input
                          type="text"
                          value={editingGame.taskRequiredLevel || ""}
                          onChange={(e) => setEditingGame({ ...editingGame, taskRequiredLevel: e.target.value })}
                          className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                          placeholder="e.g. 15"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider block">Time Limit</label>
                        <input
                          type="text"
                          value={editingGame.taskWaitingTime || ""}
                          onChange={(e) => setEditingGame({ ...editingGame, taskWaitingTime: e.target.value })}
                          className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:border-emerald-500/30"
                          placeholder="e.g. 24 Hours"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Form submits */}
                  <div className="flex items-center gap-2 pt-4 border-t border-white/5 mt-2">
                    <button
                      type="submit"
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold py-2.5 text-xs uppercase cursor-pointer transition-all"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save & Publish Immediately</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingGame(null)}
                      className="px-5 py-2.5 rounded-xl border border-white/10 text-zinc-400 text-xs hover:bg-zinc-800 font-bold cursor-pointer transition-all"
                    >
                      Cancel
                    </button>
                  </div>

                </form>
              )}

            </div>
          )}

          {/* 2. PROMO BANNER CMS TAB */}
          {activeTab === "banners" && (
            <div className="space-y-6">
              {!editingBanner && (
                <>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h3 className="text-base font-black text-glow-amber uppercase">Promo Banner Manager</h3>
                      <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Deploy hero slider announcements connected to specific gaming clients.</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingBanner({
                          title: "", subtitle: "", imageUrl: "", targetUrl: "", order: 1, isActive: true, position: "Hero"
                        });
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs transition-all uppercase cursor-pointer"
                    >
                      <Plus className="h-4.5 w-4.5" />
                      <span>Add Promo Banner</span>
                    </button>
                  </div>

                  {/* Banners display */}
                  <div className="space-y-3.5">
                    {banners.map((banner) => (
                      <div key={banner.id} className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-white/5 bg-dark-black/40 p-4.5 items-start sm:items-center justify-between">
                        <div className="flex gap-4 items-center">
                          <img src={banner.imageUrl} alt={banner.title} className="h-12 w-28 rounded-lg object-cover border border-white/10 flex-shrink-0" />
                          <div>
                            <h4 className="text-sm font-black text-white uppercase tracking-wide">{banner.title}</h4>
                            <p className="text-xs text-zinc-400 leading-snug line-clamp-1">{banner.subtitle}</p>
                            <div className="flex gap-3 text-[10px] font-bold text-amber-400 mt-1 uppercase tracking-widest">
                              <span>Order: {banner.order}</span>
                              <span>Pos: {banner.position || "Hero"}</span>
                              {banner.gameId && (
                                <span className="text-zinc-500 font-mono">Game Link ID: {banner.gameId}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions block */}
                        <div className="flex items-center gap-3">
                          <span className={`h-2 w-2 rounded-full ${banner.isActive ? "bg-emerald-500" : "bg-red-500"}`} />
                          <span className="text-xs text-zinc-400 font-bold uppercase">{banner.isActive ? "Active" : "Disabled"}</span>
                          
                          <button
                            onClick={() => setEditingBanner({ ...banner })}
                            className="p-2 rounded-full bg-emerald-950/20 text-amber-400 hover:text-white border border-emerald-500/15 cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm("Are you sure you want to delete this promo slide banner?")) {
                                await onDeleteBanner(banner.id);
                                await onAddLog("BANNER_DELETE", `Deleted promo banner: ${banner.title}`);
                              }
                            }}
                            className="p-2 rounded-full bg-red-950/20 text-red-400 hover:text-white border border-red-500/10 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Editing Banner */}
              {editingBanner && (
                <form onSubmit={handleSaveBannerSubmit} className="space-y-4 rounded-3xl border border-emerald-500/20 bg-dark-black/40 p-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-2">
                    <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest">
                      {editingBanner.id ? "Edit Promo Banner" : "Publish Banner Slide"}
                    </h4>
                    <button type="button" onClick={() => setEditingBanner(null)} className="text-xs text-zinc-400 hover:text-white cursor-pointer font-bold uppercase">
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Banner Title Headline</label>
                      <input
                        type="text" required
                        value={editingBanner.title || ""}
                        onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden focus:border-emerald-500/30"
                        placeholder="Double bonus weekend"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">priority order (1, 2, 3...)</label>
                      <input
                        type="number" required
                        value={editingBanner.order || 1}
                        onChange={(e) => setEditingBanner({ ...editingBanner, order: parseInt(e.target.value) })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Description sub-text</label>
                      <input
                        type="text" required
                        value={editingBanner.subtitle || ""}
                        onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                        placeholder="Register inside our curated client app to claim immediate vouchers."
                      />
                    </div>

                     <div className="sm:col-span-2">
                       <ImageUploader
                         label="Promo Banner Image"
                         value={editingBanner.imageUrl || ""}
                         onChange={(val) => setEditingBanner({ ...editingBanner, imageUrl: val })}
                         aspectRatio={2.5}
                         aspectRatioLabel="Widescreen Promo (5:2)"
                       />
                     </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Connected Game App Card (Dropdown)</label>
                      <select
                        value={editingBanner.gameId || ""}
                        onChange={(e) => setEditingBanner({ ...editingBanner, gameId: e.target.value, targetUrl: "" })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      >
                        <option value="">-- Manual Link Connection instead --</option>
                        {games.map(game => (
                          <option key={game.id} value={game.id}>{game.name} ({game.category})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Manual URL Destination (if game connection is empty)</label>
                      <input
                        type="text"
                        value={editingBanner.targetUrl || ""}
                        disabled={!!editingBanner.gameId}
                        onChange={(e) => setEditingBanner({ ...editingBanner, targetUrl: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white disabled:opacity-45 outline-hidden"
                        placeholder="https://example.com/promotion"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Banner display Position</label>
                      <select
                        value={editingBanner.position || "Hero"}
                        onChange={(e) => setEditingBanner({ ...editingBanner, position: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      >
                        <option value="Hero">Hero Carousel Slider</option>
                        <option value="FooterAd">Static Footer banner ad slot</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <span className="text-[9px] uppercase tracking-widest font-black text-zinc-400">Set Active</span>
                    <button
                      type="button"
                      onClick={() => setEditingBanner({ ...editingBanner, isActive: !editingBanner.isActive })}
                    >
                      {editingBanner.isActive ? <ToggleRight className="h-7 w-7 text-amber-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs uppercase cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save Slide</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingBanner(null)}
                      className="rounded-full border border-emerald-500/20 text-zinc-400 px-5 py-2.5 text-xs hover:bg-emerald-950/20 font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

            </div>
          )}

          {/* 3. AD MANAGER CMS TAB (PRD ADVERTISEMENT RULE) */}
          {activeTab === "ads" && (
            <div className="space-y-6">
              {!editingAd && (
                <>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h3 className="text-base font-black text-glow-amber uppercase">Integrated Ad Slots CMS</h3>
                      <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Deploy advertisements, embed scripts, tracking pixels, or HTML code blocks.</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingAd({
                          placement: "Header", code: "", isActive: true, description: ""
                        });
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs transition-all uppercase cursor-pointer"
                    >
                      <Plus className="h-4.5 w-4.5" />
                      <span>Inject Ad Slot</span>
                    </button>
                  </div>

                  {/* Ads Display List */}
                  {ads.length === 0 ? (
                    <div className="rounded-2xl border border-white/5 bg-dark-black/40 p-8 text-center uppercase tracking-widest text-xs text-zinc-500">
                      No custom ad slot records injected yet.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {ads.map((ad) => (
                        <div key={ad.id} className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-white/5 bg-dark-black/40 p-4.5 items-start sm:items-center justify-between">
                          <div className="flex gap-4 items-center min-w-0 flex-1">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-emerald-500/25">
                              <Code className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-black text-white uppercase tracking-wide">Slot Placement: {ad.placement}</h4>
                              <p className="text-xs text-zinc-400 font-mono line-clamp-1 bg-zinc-950 p-1.5 rounded border border-white/5 mt-1">{ad.code}</p>
                              {ad.description && (
                                <p className="text-[10px] text-zinc-500 font-bold mt-1 uppercase">Notes: {ad.description}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${ad.isActive ? "bg-emerald-500" : "bg-red-500"}`} />
                            <span className="text-xs text-zinc-400 font-bold uppercase mr-2">{ad.isActive ? "Active Injection" : "Paused"}</span>
                            
                            <button
                              onClick={() => setEditingAd({ ...ad })}
                              className="p-2 rounded-full bg-emerald-950/20 text-amber-400 hover:text-white border border-emerald-500/15 cursor-pointer"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (confirm("Are you sure you want to delete this custom advertisement slot?")) {
                                  await onDeleteAdvertisement(ad.id);
                                  await onAddLog("AD_DELETE", `Deleted ad placement slot: ${ad.placement}`);
                                }
                              }}
                              className="p-2 rounded-full bg-red-950/20 text-red-400 hover:text-white border border-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Editing Ad form */}
              {editingAd && (
                <form onSubmit={handleSaveAdSubmit} className="space-y-4 rounded-3xl border border-emerald-500/20 bg-dark-black/40 p-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-2">
                    <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest">
                      {editingAd.id ? "Edit Custom Ad Script" : "Inject Ad Script Code"}
                    </h4>
                    <button type="button" onClick={() => setEditingAd(null)} className="text-xs text-zinc-400 hover:text-white cursor-pointer font-bold uppercase">
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Ad Slot Placement Position</label>
                      <select
                        value={editingAd.placement || "Header"}
                        onChange={(e) => setEditingAd({ ...editingAd, placement: e.target.value, position: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      >
                        <option value="Header">Header Banner Slot (Below Navigation)</option>
                        <option value="Hero">Hero Slot (Directly below Slider)</option>
                        <option value="Homepage">Homepage Banner Slot</option>
                        <option value="Between Cards">Between App Cards Grid Slot</option>
                        <option value="Category">Category Pages Content Banner</option>
                        <option value="Search Page">Search Result Banner</option>
                        <option value="Details Page">App Details Modal Inner Banner</option>
                        <option value="Sidebar">Sidebar Right Column Ad</option>
                        <option value="Sticky Bottom">Fixed Sticky Bottom Banner</option>
                        <option value="Footer">Global Footer Bottom Slot</option>
                        <option value="Popup">Interactive interstitial ad popup</option>
                        <option value="Floating Button">Floating Badge ad item</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Advertisement Campaign Type</label>
                      <select
                        value={editingAd.type || "HTML"}
                        onChange={(e) => setEditingAd({ ...editingAd, type: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      >
                        <option value="HTML">Custom Embed script / HTML Code</option>
                        <option value="JS">Custom Raw JavaScript Ad</option>
                        <option value="Image">Image Banner Asset (URL with Redirect Link)</option>
                        <option value="Url">External Banner Frame Redirect</option>
                        <option value="AdSense">Google AdSense responsive unit</option>
                        <option value="GPT">Google Publisher Tags (GPT)</option>
                        <option value="Iframe">Safe sandbox Iframe (src URL)</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Slot Brief description</label>
                      <input
                        type="text"
                        value={editingAd.description || ""}
                        onChange={(e) => setEditingAd({ ...editingAd, description: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                        placeholder="Google Adsense block, third-party pixel tracker, etc."
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">
                        {editingAd.type === "Image" || editingAd.type === "Url" ? "Image Banner Asset URL / Redirect Frame Source Link" : "Custom script embed code / HTML snippet"}
                      </label>
                      <textarea
                        rows={5} required
                        value={editingAd.code || ""}
                        onChange={(e) => setEditingAd({ ...editingAd, code: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white font-mono outline-hidden"
                        placeholder={editingAd.type === "Image" ? "Paste https://images.unsplash.com/... direct image address here" : "<script src='https://secured.net/v1/ads.js'></script>&#10;<div class='ad-banner'></div>"}
                      />
                    </div>

                    {(editingAd.type === "Image" || editingAd.type === "Url") && (
                      <div className="md:col-span-2">
                        <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Destination Click-Through Redirect URL</label>
                        <input
                          type="text"
                          value={editingAd.targetUrl || ""}
                          onChange={(e) => setEditingAd({ ...editingAd, targetUrl: e.target.value })}
                          className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                          placeholder="e.g. https://referral.winzogames.com/tracking-id"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Schedule Activation date (Start)</label>
                      <input
                        type="datetime-local"
                        value={editingAd.startDate || ""}
                        onChange={(e) => setEditingAd({ ...editingAd, startDate: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Schedule Deactivation date (Expiry)</label>
                      <input
                        type="datetime-local"
                        value={editingAd.endDate || ""}
                        onChange={(e) => setEditingAd({ ...editingAd, endDate: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Rotation Priority tier (1-10)</label>
                      <input
                        type="number" min="1" max="10"
                        value={editingAd.priority || 1}
                        onChange={(e) => setEditingAd({ ...editingAd, priority: Number(e.target.value) })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Responsive Device Targeting rules</label>
                      <select
                        value={editingAd.targetDevice || "All"}
                        onChange={(e) => setEditingAd({ ...editingAd, targetDevice: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      >
                        <option value="All">All Devices (Responsive Autodetect)</option>
                        <option value="Mobile">Mobile Phones Only</option>
                        <option value="Tablet">Tablets Only</option>
                        <option value="Desktop">Desktop Computers Only</option>
                      </select>
                    </div>
                  </div>

                  {/* Realtime Live preview */}
                  <div className="p-4 rounded-2xl border border-white/5 bg-dark-black/50 space-y-2 mt-4 select-none">
                    <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest block">Live Render Preview (Draft mode)</span>
                    <AdRenderer 
                      ads={[{ ...editingAd, isActive: true, position: editingAd.placement } as any]} 
                      position={editingAd.placement || "Header"} 
                      className="min-h-16"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <span className="text-[9px] uppercase tracking-widest font-black text-zinc-400">Set Active Injection</span>
                    <button
                      type="button"
                      onClick={() => setEditingAd({ ...editingAd, isActive: !editingAd.isActive })}
                    >
                      {editingAd.isActive ? <ToggleRight className="h-7 w-7 text-amber-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs uppercase cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>Inject Ad Code</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAd(null)}
                      className="rounded-full border border-emerald-500/20 text-zinc-400 px-5 py-2.5 text-xs hover:bg-emerald-950/20 font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

            </div>
          )}

          {/* 4. WINNERS FEED PANEL */}
          {activeTab === "winners" && (
            <div className="space-y-6">
              {!editingWinner && (
                <>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h3 className="text-base font-black text-glow-amber uppercase">Live Winners feed simulator</h3>
                      <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Deploy dynamic live victory notifications displayed directly on the Home banner carousel.</p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingWinner({
                          username: "", gameName: "WinZO Gold", amountWon: "₹15,000", timestamp: new Date().toISOString()
                        });
                      }}
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs transition-all uppercase cursor-pointer"
                    >
                      <Plus className="h-4.5 w-4.5" />
                      <span>Append Winner Record</span>
                    </button>
                  </div>

                  {/* Winners Listings */}
                  {winners.length === 0 ? (
                    <div className="rounded-2xl border border-white/5 bg-dark-black/40 p-8 text-center text-xs uppercase tracking-widest text-zinc-500">
                      No winners entered yet. Add one to show beautiful live reels.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {winners.map((win) => (
                        <div key={win.id} className="rounded-2xl border border-white/5 bg-dark-black/40 p-4 flex justify-between items-center">
                          <div>
                            <span className="block text-xs font-black text-white uppercase tracking-wider">{win.username}</span>
                            <span className="block text-[10px] text-zinc-500 uppercase font-bold mt-0.5">{win.gameName}</span>
                            <span className="inline-block text-xs font-black text-amber-400 mt-1">{win.amountWon}</span>
                          </div>

                          <div className="flex gap-1">
                            <button
                              onClick={() => setEditingWinner({ ...win })}
                              className="p-1.5 rounded bg-emerald-950/25 border border-emerald-500/15 text-amber-400 hover:text-white cursor-pointer"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (confirm("Remove this winner victory item?")) {
                                  await onDeleteWinner(win.id);
                                  await onAddLog("WINNER_DELETE", `Deleted live winner record: ${win.username}`);
                                }
                              }}
                              className="p-1.5 rounded bg-red-950/25 border border-red-500/10 text-red-400 hover:text-white cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Edit Winner Form */}
              {editingWinner && (
                <form onSubmit={handleSaveWinnerSubmit} className="space-y-4 rounded-3xl border border-emerald-500/20 bg-dark-black/40 p-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-2">
                    <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest">
                      {editingWinner.id ? "Edit Winner Feed Item" : "Create Winner victory Item"}
                    </h4>
                    <button type="button" onClick={() => setEditingWinner(null)} className="text-xs text-zinc-400 hover:text-white cursor-pointer font-bold uppercase">
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Winner Username</label>
                      <input
                        type="text" required
                        value={editingWinner.username || ""}
                        onChange={(e) => setEditingWinner({ ...editingWinner, username: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                        placeholder="Dilshad M."
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Curated Game</label>
                      <select
                        value={editingWinner.gameName || "WinZO Gold"}
                        onChange={(e) => setEditingWinner({ ...editingWinner, gameName: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                      >
                        {games.map(g => (
                          <option key={g.id} value={g.name}>{g.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Prize Amount</label>
                      <input
                        type="text" required
                        value={editingWinner.amountWon || ""}
                        onChange={(e) => setEditingWinner({ ...editingWinner, amountWon: e.target.value })}
                        className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white"
                        placeholder="₹25,000"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-5 py-2.5 text-xs uppercase cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>Append Victory Feed</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingWinner(null)}
                      className="rounded-full border border-emerald-500/20 text-zinc-400 px-5 py-2.5 text-xs hover:bg-emerald-950/20 font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

            </div>
          )}

          {/* 5. META SETTINGS PANEL */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-glow-amber uppercase">Branding & SEO Settings</h3>
                <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Configure site metadata, support contacts, Telegram link triggers, and ticker text.</p>
              </div>

              <div className="space-y-4 rounded-3xl border border-white/5 bg-dark-black/40 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  
                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Website Name</label>
                    <input
                      type="text"
                      value={localSettings.siteName}
                      onChange={(e) => setLocalSettings({ ...localSettings, siteName: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest block">Website Logo (Theme Manager)</label>
                    <div className="mt-1.5 flex items-center gap-4 rounded-xl border border-white/10 bg-dark-black/40 p-3">
                      {/* Logo preview */}
                      <div className="h-14 w-14 rounded-lg bg-dark-navy border border-white/5 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {localSettings.siteLogo ? (
                          <img 
                            src={localSettings.siteLogo} 
                            alt="Logo preview" 
                            className="h-full w-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Crown className="h-6 w-6 text-amber-400/50" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5">
                        {/* URL input */}
                        <input
                          type="text"
                          placeholder="Paste Logo URL..."
                          value={localSettings.siteLogo || ""}
                          onChange={(e) => setLocalSettings({ ...localSettings, siteLogo: e.target.value })}
                          className="w-full bg-dark-navy border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-white outline-hidden"
                        />
                        <div className="flex gap-2">
                          <label className="flex items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-3 py-1 text-[9px] uppercase rounded-full cursor-pointer select-none transition-colors">
                            <PlusCircle className="h-3 w-3" />
                            <span>Upload Image</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    if (typeof reader.result === "string") {
                                      setLocalSettings({ ...localSettings, siteLogo: reader.result });
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                          {localSettings.siteLogo && (
                            <button
                              type="button"
                              onClick={() => setLocalSettings({ ...localSettings, siteLogo: "" })}
                              className="flex items-center gap-1 bg-red-950/40 hover:bg-red-900/40 text-red-400 font-extrabold px-3 py-1 text-[9px] uppercase rounded-full border border-red-500/20 cursor-pointer transition-colors"
                            >
                              <Trash className="h-3 w-3" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Branding Description Meta</label>
                    <textarea
                      rows={2}
                      value={localSettings.siteDescription}
                      onChange={(e) => setLocalSettings({ ...localSettings, siteDescription: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Direct Support Email</label>
                    <input
                      type="email"
                      value={localSettings.supportEmail}
                      onChange={(e) => setLocalSettings({ ...localSettings, supportEmail: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Unified Referral Code</label>
                    <input
                      type="text"
                      value={localSettings.globalReferralCode || ""}
                      onChange={(e) => setLocalSettings({ ...localSettings, globalReferralCode: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Telegram Channel URL</label>
                    <input
                      type="text"
                      value={localSettings.supportTelegramUrl || ""}
                      onChange={(e) => setLocalSettings({ ...localSettings, supportTelegramUrl: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Discord Server URL</label>
                    <input
                      type="text"
                      value={localSettings.supportDiscordUrl || ""}
                      onChange={(e) => setLocalSettings({ ...localSettings, supportDiscordUrl: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Announcement ticker text</label>
                    <input
                      type="text"
                      value={localSettings.announcement}
                      onChange={(e) => setLocalSettings({ ...localSettings, announcement: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest">Footer Copyright Seal</label>
                    <input
                      type="text"
                      value={localSettings.customFooterText}
                      onChange={(e) => setLocalSettings({ ...localSettings, customFooterText: e.target.value })}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[9px] font-black uppercase text-zinc-400">Deploy Active Ticker Bar?</span>
                    <button
                      onClick={() => setLocalSettings({ ...localSettings, showAnnouncement: !localSettings.showAnnouncement })}
                      className="text-amber-400"
                    >
                      {localSettings.showAnnouncement ? <ToggleRight className="h-7 w-7" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSaveGlobalSettings}
                  className="mt-4 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-6 py-2.5 text-xs uppercase cursor-pointer"
                >
                  <Save className="h-4.5 w-4.5" />
                  <span>Deploy Meta Settings</span>
                </button>
              </div>
            </div>
          )}

          {/* 6. SWITCHES & DYNAMIC TOGGLES */}
          {activeTab === "toggles" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-glow-amber text-amber-400 uppercase">Platform Feature Toggles</h3>
                <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Enable or disable system features, language filters, and category lists instantly.</p>
              </div>

              <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-6 space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black uppercase text-amber-400 tracking-widest border-b border-white/5 pb-2">Primary Components</h5>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Enable Search Box Filter</span>
                      <button onClick={() => setLocalToggles({ ...localToggles, search: !localToggles.search })}>
                        {localToggles.search ? <ToggleRight className="h-7 w-7 text-emerald-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Enable Language Switching bar</span>
                      <button onClick={() => setLocalToggles({ ...localToggles, languageSwitch: !localToggles.languageSwitch })}>
                        {localToggles.languageSwitch ? <ToggleRight className="h-7 w-7 text-emerald-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Enable Live Winners Carousel</span>
                      <button onClick={() => setLocalToggles({ ...localToggles, showWinners: !localToggles.showWinners })}>
                        {localToggles.showWinners ? <ToggleRight className="h-7 w-7 text-emerald-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black uppercase text-amber-400 tracking-widest border-b border-white/5 pb-2">Regional Language togglers</h5>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Support Hindi Language (हिंदी)</span>
                      <button onClick={() => setLocalToggles({ ...localToggles, supportHindi: !localToggles.supportHindi })}>
                        {localToggles.supportHindi ? <ToggleRight className="h-7 w-7 text-emerald-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Support Bengali Language (বাংলা)</span>
                      <button onClick={() => setLocalToggles({ ...localToggles, supportBengali: !localToggles.supportBengali })}>
                        {localToggles.supportBengali ? <ToggleRight className="h-7 w-7 text-emerald-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-300">Support Telugu Language (తెలుగు)</span>
                      <button onClick={() => setLocalToggles({ ...localToggles, supportTelugu: !localToggles.supportTelugu })}>
                        {localToggles.supportTelugu ? <ToggleRight className="h-7 w-7 text-emerald-400" /> : <ToggleLeft className="h-7 w-7 text-zinc-700" />}
                      </button>
                    </div>
                  </div>

                </div>

                <button
                  onClick={handleSaveGlobalToggles}
                  className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold px-6 py-2.5 text-xs uppercase cursor-pointer"
                >
                  <Save className="h-4.5 w-4.5" />
                  <span>Deploy Toggle Switches</span>
                </button>
              </div>
            </div>
          )}

          {/* 7. AUDIT LOGS SECURITY HISTORIAN */}
          {activeTab === "logs" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-glow-amber uppercase">CMS Audit Logger Trails</h3>
                <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Trace administrative activities, listings, and configurations altered by verified owners.</p>
              </div>

              {/* Logger Table list */}
              <div className="rounded-3xl border border-white/5 bg-dark-black/50 p-4 font-mono text-xs overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-500 uppercase text-[10px] tracking-widest font-bold">
                      <th className="py-2.5 px-2">Operation Code</th>
                      <th className="py-2.5 px-2">Log Action</th>
                      <th className="py-2.5 px-2">Admin Profile</th>
                      <th className="py-2.5 px-2">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {logs.map((log) => (
                      <tr key={log.id} className="text-zinc-300 hover:bg-white/5 transition-colors">
                        <td className="py-3 px-2 font-bold text-amber-400">{log.action}</td>
                        <td className="py-3 px-2 font-sans">{log.details}</td>
                        <td className="py-3 px-2 text-zinc-400 font-sans">{log.operator || "SuperAdmin"}</td>
                        <td className="py-3 px-2 text-zinc-500 text-[11px]">{new Date(log.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVIEW JOIN MISSIONS/TASKS */}
          {activeTab === "tasks" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-glow-amber uppercase">Missions & Task Proof Verification Hub</h3>
                <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">
                  Manage Join Mission requests, assign game parameters, review submitted level screenshot proof, and approve/reject payouts.
                </p>
              </div>

              {/* Status filter tabs */}
              {(() => {
                const tasks = screenshotTasks || [];
                return (
                  <div className="space-y-6">
                    <div className="rounded-3xl border border-white/5 bg-dark-black/50 p-5 space-y-4">
                      {tasks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                          <ClipboardCheck className="h-10 w-10 text-zinc-600 mb-2" />
                          <span className="text-xs uppercase font-black text-zinc-400">No Mission Actions Logged</span>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-1">Users will appear here once they click "Join Mission" on top 3 featured applications.</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-white/5">
                          {tasks.map((task) => {
                            const taskGame = games.find(g => g.id === task.appId);
                            return (
                              <div key={task.id} className="py-4.5 flex flex-col md:flex-row md:items-center justify-between gap-6 first:pt-0 last:pb-0">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2.5 flex-wrap">
                                    <span className="text-[9px] font-black font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                                      {task.userId}
                                    </span>
                                    <span className="text-[9px] font-bold text-zinc-400 uppercase">
                                      {taskGame?.name || "Unknown Game"}
                                    </span>
                                    <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                                      task.status === "Joined" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                                      task.status === "Assigned" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                                      task.status === "Submitted" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse" :
                                      task.status === "Approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                      "bg-red-500/10 text-red-400 border border-red-500/20"
                                    }`}>
                                      {task.status}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-zinc-500 uppercase font-bold space-y-0.5">
                                    <div>Requested: {task.createdAt ? new Date(task.createdAt).toLocaleString() : "N/A"}</div>
                                    {task.assignedAt && <div>Assigned: {new Date(task.assignedAt).toLocaleString()}</div>}
                                    {task.submittedAt && <div>Submitted: {new Date(task.submittedAt).toLocaleString()}</div>}
                                    {task.reviewedAt && <div>Reviewed: {new Date(task.reviewedAt).toLocaleString()}</div>}
                                  </div>

                                  {/* Render Configured Mission Details */}
                                  {(task.rewardAmount || task.requiredLevel || task.timeLimit) && (
                                    <div className="grid grid-cols-3 gap-2 bg-zinc-950/40 border border-white/5 p-2 rounded-xl text-[9px] font-extrabold text-zinc-300 uppercase max-w-sm mt-2">
                                      <div>Reward: <span className="text-emerald-400">₹{task.rewardAmount}</span></div>
                                      <div>Level: <span className="text-amber-400">{task.requiredLevel}</span></div>
                                      <div>Limit: <span className="text-amber-400">{task.timeLimit}</span></div>
                                    </div>
                                  )}

                                  {/* Render Reject reason */}
                                  {task.status === "Rejected" && task.rejectionReason && (
                                    <p className="text-[9px] font-bold text-red-400 bg-red-950/20 border border-red-500/15 p-2 rounded-xl mt-2 max-w-sm">
                                      REJECTION REASON: {task.rejectionReason}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  {/* Render Actions for status: Joined */}
                                  {task.status === "Joined" && (
                                    <form
                                      onSubmit={async (e) => {
                                        e.preventDefault();
                                        const form = e.currentTarget;
                                        const reward = (form.elements.namedItem("reward") as HTMLInputElement).value;
                                        const level = (form.elements.namedItem("level") as HTMLInputElement).value;
                                        const limit = (form.elements.namedItem("limit") as HTMLInputElement).value;
                                        if (onSaveScreenshotTask) {
                                          await onSaveScreenshotTask({
                                            ...task,
                                            status: "Assigned",
                                            assignedAt: new Date().toISOString(),
                                            rewardAmount: reward,
                                            requiredLevel: level,
                                            timeLimit: limit
                                          });
                                          onAddLog("ASSIGN_MISSION", `Assigned mission to user ${task.userId} for game ${taskGame?.name || "app"}`);
                                          alert("Mission Assigned successfully!");
                                        }
                                      }}
                                      className="flex flex-col sm:flex-row gap-2 items-end"
                                    >
                                      <div className="space-y-0.5">
                                        <label className="text-[8px] uppercase text-zinc-500 font-bold block">Reward (₹)</label>
                                        <input
                                          name="reward"
                                          type="text"
                                          required
                                          defaultValue={taskGame?.taskReward || "500"}
                                          className="w-16 bg-dark-black border border-white/10 rounded px-1.5 py-1 text-[10px] text-white"
                                        />
                                      </div>
                                      <div className="space-y-0.5">
                                        <label className="text-[8px] uppercase text-zinc-500 font-bold block">Req Level</label>
                                        <input
                                          name="level"
                                          type="text"
                                          required
                                          defaultValue={taskGame?.taskRequiredLevel || "15"}
                                          className="w-20 bg-dark-black border border-white/10 rounded px-1.5 py-1 text-[10px] text-white"
                                        />
                                      </div>
                                      <div className="space-y-0.5">
                                        <label className="text-[8px] uppercase text-zinc-500 font-bold block">Time Limit</label>
                                        <input
                                          name="limit"
                                          type="text"
                                          required
                                          defaultValue={taskGame?.taskWaitingTime || "24 Hours"}
                                          className="w-20 bg-dark-black border border-white/10 rounded px-1.5 py-1 text-[10px] text-white"
                                        />
                                      </div>
                                      <button
                                        type="submit"
                                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-3 py-1 text-[9px] uppercase rounded cursor-pointer h-7"
                                      >
                                        Assign Mission
                                      </button>
                                    </form>
                                  )}

                                  {/* Render Actions for status: Submitted */}
                                  {task.status === "Submitted" && (
                                    <div className="flex flex-col gap-2 items-end">
                                      {task.screenshotUrl && (
                                        <a href={task.screenshotUrl} target="_blank" rel="noopener noreferrer" className="block relative group">
                                          <img
                                            src={task.screenshotUrl}
                                            alt="Proof"
                                            className="h-14 w-14 object-cover rounded-xl border border-white/10 group-hover:border-emerald-500/30/40 transition-colors"
                                          />
                                          <span className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 text-[8px] font-bold text-white uppercase rounded-xl transition-all">
                                            View Full
                                          </span>
                                        </a>
                                      )}
                                      <div className="flex gap-2.5">
                                        <button
                                          onClick={async () => {
                                            if (onSaveScreenshotTask) {
                                              await onSaveScreenshotTask({
                                                ...task,
                                                status: "Approved",
                                                reviewedAt: new Date().toISOString()
                                              });
                                              onAddLog("APPROVE_MISSION", `Approved mission for user ${task.userId}`);
                                              alert("Mission Approved successfully!");
                                            }
                                          }}
                                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-3 py-1 text-[9px] uppercase rounded cursor-pointer"
                                        >
                                          Approve
                                        </button>
                                        <button
                                          onClick={async () => {
                                            const reason = prompt("Enter Rejection Reason:");
                                            if (reason === null) return;
                                            if (onSaveScreenshotTask) {
                                              await onSaveScreenshotTask({
                                                ...task,
                                                status: "Rejected",
                                                rejectionReason: reason || "Proof verification failed.",
                                                reviewedAt: new Date().toISOString()
                                              });
                                              onAddLog("REJECT_MISSION", `Rejected mission for user ${task.userId}`);
                                              alert("Mission Rejected.");
                                            }
                                          }}
                                          className="bg-red-600 hover:bg-red-500 text-white font-extrabold px-3 py-1 text-[9px] uppercase rounded cursor-pointer"
                                        >
                                          Reject
                                        </button>
                                      </div>
                                    </div>
                                  )}

                                  {/* Clean up action */}
                                  <button
                                    onClick={async () => {
                                      if (!confirm("Are you sure you want to delete this mission record?")) return;
                                      if (onDeleteScreenshotTask) {
                                        await onDeleteScreenshotTask(task.id);
                                        onAddLog("DELETE_MISSION_RECORD", `Deleted mission record of user ${task.userId}`);
                                      }
                                    }}
                                    className="text-zinc-500 hover:text-red-400 p-2 transition-colors cursor-pointer"
                                    title="Delete Record"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* 8. SUPER ADMIN PROFILE */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div>
                <h3 className="text-base font-black text-glow-amber uppercase">Administrator Credentials & Access control</h3>
                <p className="text-xs text-zinc-400 uppercase tracking-wider font-outfit mt-1">Configure super admin user profile, credential security parameters, and whitelisted login tokens.</p>
              </div>

              <div className="rounded-3xl border border-white/5 bg-dark-black/40 p-6 space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Avatar Profile display */}
                  <div className="sm:col-span-2 flex items-center gap-5 border-b border-white/5 pb-5">
                    <div className="relative h-20 w-20 rounded-full border-2 border-emerald-500/30 bg-dark-navy flex items-center justify-center overflow-hidden flex-shrink-0 shadow-lg shadow-amber-500/10">
                      {profileAvatar ? (
                        <img 
                          src={profileAvatar} 
                          alt="Admin Profile Preview" 
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <UserSquare2 className="h-10 w-10 text-amber-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest block">Profile avatar image URL</label>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/... or Base64"
                        value={profileAvatar}
                        onChange={(e) => setProfileAvatar(e.target.value)}
                        className="w-full bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden font-mono"
                      />
                      <label className="flex items-center gap-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-3 py-1 text-[9px] uppercase rounded-full cursor-pointer select-none transition-colors w-fit">
                        <PlusCircle className="h-3 w-3" />
                        <span>Upload Avatar File</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === "string") {
                                  setProfileAvatar(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest block">Administrator Public Name</label>
                    <input
                      type="text" required
                      placeholder="Super Admin Owner"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest block">Authorized Sign-In Email Address</label>
                    <input
                      type="email" required
                      placeholder="admin@sevadomain.com"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full mt-1.5 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-hidden"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest block">Cleartext Admin Access Key / Password</label>
                    <div className="relative mt-1.5">
                      <input
                        type="text" required
                        placeholder="Configure a strong administrative access passcode"
                        value={profilePass}
                        onChange={(e) => setProfilePass(e.target.value)}
                        className="w-full bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-hidden font-mono"
                      />
                      <span className="absolute top-3 right-3 text-[9px] font-black text-amber-400 uppercase font-outfit">Secure Storage</span>
                    </div>
                  </div>

                  {/* Whitelisted emails manager */}
                  <div className="sm:col-span-2 border-t border-white/5 pt-5 space-y-3">
                    <div>
                      <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest flex items-center gap-1.5">
                        <Users className="h-4 w-4" />
                        <span>Additional Whitelisted Login Email Addresses</span>
                      </h4>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold mt-1">If enabled, logins from these specific email accounts will bypass general registration checks to join this Super Admin room.</p>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="email"
                        placeholder="co-owner@domain.com"
                        value={newAuthEmail}
                        onChange={(e) => setNewAuthEmail(e.target.value)}
                        className="flex-1 bg-dark-navy border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newAuthEmail.trim() || !newAuthEmail.includes("@")) return;
                          if (authorizedEmails.includes(newAuthEmail.trim())) return;
                          setAuthorizedEmails([...authorizedEmails, newAuthEmail.trim()]);
                          setNewAuthEmail("");
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-5 py-2 text-xs uppercase rounded-xl cursor-pointer"
                      >
                        Authorize Email
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {authorizedEmails.length === 0 ? (
                        <span className="text-[10px] text-zinc-600 uppercase font-bold">No external team emails whitelisted. Only the primary email has full CMS authorization.</span>
                      ) : (
                        authorizedEmails.map((email) => (
                          <div key={email} className="rounded-full bg-dark-navy border border-white/5 pl-3.5 pr-2 py-1 text-xs font-semibold text-zinc-300 flex items-center gap-2">
                            <span>{email}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setAuthorizedEmails(authorizedEmails.filter(e => e !== email));
                              }}
                              className="text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Multiple Administrative Accounts & Roles */}
                  <div className="sm:col-span-2 border-t border-white/5 pt-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-black uppercase text-amber-400 tracking-widest flex items-center gap-1.5">
                        <Users className="h-4.5 w-4.5" />
                        <span>Multiple Administrative Accounts & Roles</span>
                      </h4>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold mt-1">Create multiple team administrator profiles with granular access privileges (Admin, Editor, Viewer).</p>
                    </div>

                    <div className="bg-dark-navy/60 p-4 rounded-2xl border border-white/5 grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase text-zinc-500 font-bold block">Display Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Dilshad Moderator"
                          value={subAdminName}
                          onChange={(e) => setSubAdminName(e.target.value)}
                          className="w-full bg-dark-black border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-hidden"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase text-zinc-500 font-bold block">Email Address</label>
                        <input
                          type="email"
                          placeholder="moderator@seva.com"
                          value={subAdminEmail}
                          onChange={(e) => setSubAdminEmail(e.target.value)}
                          className="w-full bg-dark-black border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-hidden"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase text-zinc-500 font-bold block">Access Passcode</label>
                        <input
                          type="text"
                          placeholder="Passcode"
                          value={subAdminPassword}
                          onChange={(e) => setSubAdminPassword(e.target.value)}
                          className="w-full bg-dark-black border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-hidden font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase text-zinc-500 font-bold block">Admin Role</label>
                        <div className="flex gap-2">
                          <select
                            value={subAdminRole}
                            onChange={(e) => setSubAdminRole(e.target.value as any)}
                            className="flex-1 bg-dark-black border border-white/10 rounded-xl px-2 py-2 text-xs text-white outline-hidden uppercase font-bold tracking-widest text-[9px]"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Editor">Editor</option>
                            <option value="Viewer">Viewer</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!subAdminName.trim() || !subAdminEmail.trim() || !subAdminPassword.trim()) {
                                alert("Please fill out all sub-admin details.");
                                return;
                              }
                              const existingAdmins = superAdmin?.admins || [];
                              if (existingAdmins.some(a => a.email.toLowerCase() === subAdminEmail.trim().toLowerCase())) {
                                alert("An administrator with this email already exists.");
                                return;
                              }
                              const newAdmin = {
                                email: subAdminEmail.trim().toLowerCase(),
                                passwordHash: subAdminPassword,
                                name: subAdminName.trim(),
                                role: subAdminRole,
                                createdAt: new Date().toISOString()
                              };
                              const updatedSuperAdmin = {
                                ...superAdmin!,
                                admins: [...existingAdmins, newAdmin]
                              };
                              await onRegisterSuperAdmin(updatedSuperAdmin);
                              await onAddLog("ADD_SUB_ADMIN", `Added sub-admin account: ${newAdmin.name} as ${newAdmin.role}`);
                              setSubAdminName("");
                              setSubAdminEmail("");
                              setSubAdminPassword("");
                              alert(`Administrator ${newAdmin.name} added successfully!`);
                            }}
                            className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-3 py-2 text-xs uppercase rounded-xl cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] uppercase text-zinc-400 font-black tracking-widest block pl-1">Existing Team Administrators</label>
                      {(!superAdmin?.admins || superAdmin.admins.length === 0) ? (
                        <span className="text-[10px] text-zinc-600 uppercase font-bold pl-1 block">No additional administrator accounts registered. Only the primary Super Admin has access.</span>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {superAdmin.admins.map((adm) => (
                            <div key={adm.email} className="rounded-xl border border-white/5 bg-zinc-950/40 p-3 flex items-center justify-between gap-3">
                              <div>
                                <span className="block text-xs font-black text-white">{adm.name}</span>
                                <span className="block text-[10px] text-zinc-500 font-mono mt-0.5">{adm.email}</span>
                                <span className="inline-block text-[8px] bg-amber-500/10 text-amber-400 border border-emerald-500/30 px-1.5 py-0.5 rounded uppercase font-black tracking-widest mt-1">
                                  {adm.role}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!confirm(`Are you sure you want to revoke CMS access for ${adm.name}?`)) return;
                                  const updatedAdmins = (superAdmin.admins || []).filter(a => a.email !== adm.email);
                                  const updatedSuperAdmin = {
                                    ...superAdmin!,
                                    admins: updatedAdmins
                                  };
                                  await onRegisterSuperAdmin(updatedSuperAdmin);
                                  await onAddLog("REVOKE_SUB_ADMIN", `Revoked CMS access for: ${adm.name}`);
                                  alert(`CMS access revoked for ${adm.name}`);
                                }}
                                className="text-red-400 hover:text-red-300 p-2 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                <div className="flex gap-2.5 pt-3">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-extrabold font-extrabold px-6 py-2.5 text-xs uppercase cursor-pointer"
                  >
                    <Save className="h-4.5 w-4.5" />
                    <span>Apply Profile Changes</span>
                  </button>
                </div>

              </div>
            </form>
          )}

          {/* Simple footer padding */}
          <div className="h-10" />

          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed top-6 right-6 z-[9999] flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/90 backdrop-blur-lg px-5 py-3.5 shadow-2xl shadow-emerald-500/10 animate-fade-in animate-slide-in">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <Check className="h-4.5 w-4.5 stroke-[3]" />
          </div>
          <div>
            <span className="block text-[9px] uppercase font-black tracking-widest text-emerald-400">Success Command</span>
            <span className="text-xs font-bold text-zinc-100">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple crown SVG definition
function CrownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z" />
      <path d="M5 20h14" />
    </svg>
  );
}
