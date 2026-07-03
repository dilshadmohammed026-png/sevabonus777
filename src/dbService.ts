import { db, isFirebaseConfigured, auth } from "./firebase";
import { safeLocalStorage } from "./lib/safeStorage";
import { 
  GameApp, PromoBanner, WebsiteSettings, 
  Advertisement, FeatureToggles, AdminLog, WinnerItem, SuperAdminAccount,
  VisitorRecord, AnalyticsSummary, AnalyticEvent,
  ScreenshotTask
} from "./types";
import { 
  INITIAL_GAMES, INITIAL_BANNERS, INITIAL_SETTINGS, 
  INITIAL_ADVERTISEMENTS, INITIAL_FEATURE_TOGGLES, INITIAL_WINNERS, INITIAL_ADMIN_LOGS
} from "./initialData";
import { 
  collection, doc, getDocs, getDoc, setDoc, deleteDoc, addDoc 
} from "firebase/firestore";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// ------------------------------------------------------------------
// --- Local Storage Keys ---
// ------------------------------------------------------------------
const STORAGE_PREFIX = "sevabonus777_";
const KEY_GAMES = `${STORAGE_PREFIX}games`;
const KEY_BANNERS = `${STORAGE_PREFIX}banners`;
const KEY_SETTINGS = `${STORAGE_PREFIX}settings`;
const KEY_ADVERTISEMENTS = `${STORAGE_PREFIX}advertisements`;
const KEY_TOGGLES = `${STORAGE_PREFIX}toggles`;
const KEY_WINNERS = `${STORAGE_PREFIX}winners`;
const KEY_LOGS = `${STORAGE_PREFIX}logs`;
const KEY_ADMIN_ACC = `${STORAGE_PREFIX}admin_account`;

// Local storage helper safe fallbacks
function getLocal<T>(key: string, fallback: T): T {
  try {
    const item = safeLocalStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setLocal<T>(key: string, data: T): void {
  try {
    safeLocalStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Local storage save failed:", e);
  }
}

// Ensure local storage is initially populated if not present
export function initializeStorageIfEmpty(): void {
  try {
    if (!safeLocalStorage.getItem(KEY_GAMES)) {
      setLocal(KEY_GAMES, INITIAL_GAMES);
    }
    if (!safeLocalStorage.getItem(KEY_BANNERS)) {
      setLocal(KEY_BANNERS, INITIAL_BANNERS);
    }
    if (!safeLocalStorage.getItem(KEY_SETTINGS)) {
      setLocal(KEY_SETTINGS, INITIAL_SETTINGS);
    }
    if (!safeLocalStorage.getItem(KEY_ADVERTISEMENTS)) {
      setLocal(KEY_ADVERTISEMENTS, INITIAL_ADVERTISEMENTS);
    }
    if (!safeLocalStorage.getItem(KEY_TOGGLES)) {
      setLocal(KEY_TOGGLES, INITIAL_FEATURE_TOGGLES);
    }
    if (!safeLocalStorage.getItem(KEY_WINNERS)) {
      setLocal(KEY_WINNERS, INITIAL_WINNERS);
    }
    if (!safeLocalStorage.getItem(KEY_LOGS)) {
      setLocal(KEY_LOGS, INITIAL_ADMIN_LOGS);
    }
  } catch (e) {
    console.warn("Storage hydration bypassed:", e);
  }
}

// Run hydration immediately
initializeStorageIfEmpty();

let isInitializingFirestore = false;
let isInitialized = false;

export async function ensureFirestoreInitialized(): Promise<void> {
  if (!isFirebaseConfigured) return;
  if (isInitialized) return;

  try {
    const docRef = doc(db, "settings", "global");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      isInitialized = true;
      return;
    }

    if (isInitializingFirestore) return;
    isInitializingFirestore = true;

    console.log("Initializing Firestore database with default initial data...");

    // Save global settings
    await setDoc(doc(db, "settings", "global"), { ...INITIAL_SETTINGS });

    // Save feature toggles
    await setDoc(doc(db, "settings", "toggles"), { ...INITIAL_FEATURE_TOGGLES });

    // Save banners
    for (const banner of INITIAL_BANNERS) {
      await setDoc(doc(db, "banners", banner.id), { ...banner });
    }

    // Save advertisements
    for (const ad of INITIAL_ADVERTISEMENTS) {
      await setDoc(doc(db, "advertisements", ad.id), { ...ad });
    }

    // Save winners
    for (const winner of INITIAL_WINNERS) {
      const mappedWinner = {
        id: winner.id,
        username: winner.username,
        gameName: winner.gameName,
        amountWon: winner.amount, // Map winner.amount to amountWon to match client structures
        avatarUrl: winner.avatarUrl,
        timestamp: winner.timestamp
      };
      await setDoc(doc(db, "winners", winner.id), mappedWinner);
    }

    // Save logs
    for (const log of INITIAL_ADMIN_LOGS) {
      await setDoc(doc(db, "logs", log.id), { ...log });
    }

    isInitialized = true;
    isInitializingFirestore = false;
    console.log("Firestore database successfully initialized!");
  } catch (error) {
    isInitializingFirestore = false;
    console.warn("Firestore database initialization bypassed/failed:", error);
  }
}

// ------------------------------------------------------------------
// --- Games API ---
// ------------------------------------------------------------------
export async function getGames(): Promise<GameApp[]> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "games";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseGames: GameApp[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseGames.push({ id: docSnap.id, ...docSnap.data() } as GameApp);
      });
      return firebaseGames;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore error handled, using local storage fallback:", e);
      }
    }
  }
  return getLocal<GameApp[]>(KEY_GAMES, INITIAL_GAMES);
}

export async function saveGame(game: GameApp): Promise<void> {
  const localGames = getLocal<GameApp[]>(KEY_GAMES, INITIAL_GAMES);
  const existsIndex = localGames.findIndex(g => g.id === game.id);
  if (existsIndex >= 0) {
    localGames[existsIndex] = game;
  } else {
    localGames.push(game);
  }
  setLocal(KEY_GAMES, localGames);

  if (isFirebaseConfigured) {
    const path = `games/${game.id}`;
    try {
      await setDoc(doc(db, "games", game.id), { ...game });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function deleteGame(id: string): Promise<void> {
  let localGames = getLocal<GameApp[]>(KEY_GAMES, INITIAL_GAMES);
  localGames = localGames.filter(g => g.id !== id);
  setLocal(KEY_GAMES, localGames);

  if (isFirebaseConfigured) {
    const path = `games/${id}`;
    try {
      await deleteDoc(doc(db, "games", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Promo Banners API ---
// ------------------------------------------------------------------
export async function getBanners(): Promise<PromoBanner[]> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "banners";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseBanners: PromoBanner[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseBanners.push({ id: docSnap.id, ...docSnap.data() } as PromoBanner);
      });
      return firebaseBanners.sort((a, b) => a.order - b.order);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore error handled, using local storage banner fallback:", e);
      }
    }
  }
  const localBanners = getLocal<PromoBanner[]>(KEY_BANNERS, INITIAL_BANNERS);
  return localBanners.sort((a, b) => a.order - b.order);
}

export async function saveBanner(banner: PromoBanner): Promise<void> {
  const localBanners = getLocal<PromoBanner[]>(KEY_BANNERS, INITIAL_BANNERS);
  const existsIndex = localBanners.findIndex(b => b.id === banner.id);
  if (existsIndex >= 0) {
    localBanners[existsIndex] = banner;
  } else {
    localBanners.push(banner);
  }
  setLocal(KEY_BANNERS, localBanners);

  if (isFirebaseConfigured) {
    const path = `banners/${banner.id}`;
    try {
      await setDoc(doc(db, "banners", banner.id), { ...banner });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function deleteBanner(id: string): Promise<void> {
  let localBanners = getLocal<PromoBanner[]>(KEY_BANNERS, INITIAL_BANNERS);
  localBanners = localBanners.filter(b => b.id !== id);
  setLocal(KEY_BANNERS, localBanners);

  if (isFirebaseConfigured) {
    const path = `banners/${id}`;
    try {
      await deleteDoc(doc(db, "banners", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Website Settings API ---
// ------------------------------------------------------------------
export async function getSettings(): Promise<WebsiteSettings> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "settings/global";
    try {
      const docSnap = await getDoc(doc(db, "settings", "global"));
      if (docSnap.exists()) {
        return docSnap.data() as WebsiteSettings;
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore settings error, fallback to local storage:", e);
      }
    }
  }
  return getLocal<WebsiteSettings>(KEY_SETTINGS, INITIAL_SETTINGS);
}

export async function saveSettings(settings: WebsiteSettings): Promise<void> {
  setLocal(KEY_SETTINGS, settings);

  if (isFirebaseConfigured) {
    const path = "settings/global";
    try {
      await setDoc(doc(db, "settings", "global"), { ...settings });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Advertisements API ---
// ------------------------------------------------------------------
export async function getAdvertisements(): Promise<Advertisement[]> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "advertisements";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseAds: Advertisement[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseAds.push({ id: docSnap.id, ...docSnap.data() } as Advertisement);
      });
      return firebaseAds;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore ads error, fallback to local storage:", e);
      }
    }
  }
  return getLocal<Advertisement[]>(KEY_ADVERTISEMENTS, INITIAL_ADVERTISEMENTS);
}

export async function saveAdvertisement(ad: Advertisement): Promise<void> {
  const localAds = getLocal<Advertisement[]>(KEY_ADVERTISEMENTS, INITIAL_ADVERTISEMENTS);
  const existsIndex = localAds.findIndex(a => a.id === ad.id);
  if (existsIndex >= 0) {
    localAds[existsIndex] = ad;
  } else {
    localAds.push(ad);
  }
  setLocal(KEY_ADVERTISEMENTS, localAds);

  if (isFirebaseConfigured) {
    const path = `advertisements/${ad.id}`;
    try {
      await setDoc(doc(db, "advertisements", ad.id), { ...ad });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function deleteAdvertisement(id: string): Promise<void> {
  let localAds = getLocal<Advertisement[]>(KEY_ADVERTISEMENTS, INITIAL_ADVERTISEMENTS);
  localAds = localAds.filter(a => a.id !== id);
  setLocal(KEY_ADVERTISEMENTS, localAds);

  if (isFirebaseConfigured) {
    const path = `advertisements/${id}`;
    try {
      await deleteDoc(doc(db, "advertisements", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Feature Toggles API ---
// ------------------------------------------------------------------
export async function getFeatureToggles(): Promise<FeatureToggles> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "settings/toggles";
    try {
      const docSnap = await getDoc(doc(db, "settings", "toggles"));
      if (docSnap.exists()) {
        return docSnap.data() as FeatureToggles;
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore toggles error, fallback to local storage:", e);
      }
    }
  }
  return getLocal<FeatureToggles>(KEY_TOGGLES, INITIAL_FEATURE_TOGGLES);
}

export async function saveFeatureToggles(toggles: FeatureToggles): Promise<void> {
  setLocal(KEY_TOGGLES, toggles);

  if (isFirebaseConfigured) {
    const path = "settings/toggles";
    try {
      await setDoc(doc(db, "settings", "toggles"), { ...toggles });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Live Winners API ---
// ------------------------------------------------------------------
export async function getWinners(): Promise<WinnerItem[]> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "winners";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseWinners: WinnerItem[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseWinners.push({ id: docSnap.id, ...docSnap.data() } as WinnerItem);
      });
      return firebaseWinners;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore winners error, fallback to local storage:", e);
      }
    }
  }
  return getLocal<WinnerItem[]>(KEY_WINNERS, INITIAL_WINNERS);
}

export async function saveWinner(winner: WinnerItem): Promise<void> {
  const localWinners = getLocal<WinnerItem[]>(KEY_WINNERS, INITIAL_WINNERS);
  const existsIndex = localWinners.findIndex(w => w.id === winner.id);
  if (existsIndex >= 0) {
    localWinners[existsIndex] = winner;
  } else {
    localWinners.push(winner);
  }
  setLocal(KEY_WINNERS, localWinners);

  if (isFirebaseConfigured) {
    const path = `winners/${winner.id}`;
    try {
      await setDoc(doc(db, "winners", winner.id), { ...winner });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function deleteWinner(id: string): Promise<void> {
  let localWinners = getLocal<WinnerItem[]>(KEY_WINNERS, INITIAL_WINNERS);
  localWinners = localWinners.filter(w => w.id !== id);
  setLocal(KEY_WINNERS, localWinners);

  if (isFirebaseConfigured) {
    const path = `winners/${id}`;
    try {
      await deleteDoc(doc(db, "winners", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Admin Logs API ---
// ------------------------------------------------------------------
export async function getAdminLogs(): Promise<AdminLog[]> {
  if (isFirebaseConfigured) {
    await ensureFirestoreInitialized();
    const path = "logs";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseLogs: AdminLog[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseLogs.push({ id: docSnap.id, ...docSnap.data() } as AdminLog);
      });
      return firebaseLogs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore logs error, fallback to local storage:", e);
      }
    }
  }
  const localLogs = getLocal<AdminLog[]>(KEY_LOGS, INITIAL_ADMIN_LOGS);
  return localLogs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export async function saveAdminLog(log: AdminLog): Promise<void> {
  const localLogs = getLocal<AdminLog[]>(KEY_LOGS, INITIAL_ADMIN_LOGS);
  localLogs.unshift(log); // Prepend latest log
  setLocal(KEY_LOGS, localLogs);

  if (isFirebaseConfigured) {
    const path = `logs/${log.id}`;
    try {
      await setDoc(doc(db, "logs", log.id), { ...log });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Super Admin Credentials (One Time First Setup) ---
// ------------------------------------------------------------------
export async function getSuperAdmin(): Promise<SuperAdminAccount | null> {
  if (isFirebaseConfigured) {
    const path = "settings/superadmin";
    try {
      const docSnap = await getDoc(doc(db, "settings", "superadmin"));
      if (docSnap.exists()) {
        return docSnap.data() as SuperAdminAccount;
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        console.warn("Firestore superadmin error, fallback to local storage:", e);
      }
    }
  }
  return getLocal<SuperAdminAccount | null>(KEY_ADMIN_ACC, null);
}

export async function saveSuperAdmin(admin: SuperAdminAccount): Promise<void> {
  setLocal(KEY_ADMIN_ACC, admin);

  if (isFirebaseConfigured) {
    const path = "settings/superadmin";
    try {
      await setDoc(doc(db, "settings", "superadmin"), { ...admin });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

// ------------------------------------------------------------------
// --- Analytic Tracker Helpers ---
// ------------------------------------------------------------------
const KEY_EVENTS = `${STORAGE_PREFIX}analytic_events`;

function detectBrowser(): string {
  if (typeof window === "undefined") return "Chrome";
  const ua = window.navigator.userAgent;
  if (ua.indexOf("Firefox") > -1) return "Firefox";
  if (ua.indexOf("Opera") > -1 || ua.indexOf("OPR") > -1) return "Opera";
  if (ua.indexOf("Edge") > -1 || ua.indexOf("Edg") > -1) return "Edge";
  if (ua.indexOf("Chrome") > -1) return "Chrome";
  if (ua.indexOf("Safari") > -1) return "Safari";
  return "Chrome";
}

function detectDevice(): "Mobile" | "Tablet" | "Desktop" {
  if (typeof window === "undefined") return "Desktop";
  const ua = window.navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return "Tablet";
  }
  if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return "Mobile";
  }
  return "Desktop";
}

const COUNTRIES = ["India", "Bangladesh", "Nepal", "Pakistan", "USA", "UK", "Canada", "Germany", "Brazil", "Vietnam"];
function getRandomCountry(): string {
  return COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
}

export async function logAnalyticEvent(event: Omit<AnalyticEvent, "id" | "timestamp" | "country" | "browser" | "device">): Promise<void> {
  const browser = detectBrowser();
  const device = detectDevice();
  const country = getRandomCountry();

  const fullEvent: AnalyticEvent = {
    ...event,
    id: "evt_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    country,
    browser,
    device
  };

  const localEvents = getLocal<AnalyticEvent[]>(KEY_EVENTS, []);
  localEvents.push(fullEvent);
  setLocal(KEY_EVENTS, localEvents);

  if (isFirebaseConfigured) {
    try {
      await setDoc(doc(db, "analytic_events", fullEvent.id), fullEvent);
    } catch (error) {
      console.warn("Firestore event log bypassed:", error);
    }
  }

  // Sync back to individual GameApp if applicable
  if (event.appId) {
    const games = await getGames();
    const index = games.findIndex(g => g.id === event.appId);
    if (index >= 0) {
      const g = games[index];
      if (event.type === "click" || event.type === "referral_click" || event.type === "banner_click") {
        g.clicksCount = (g.clicksCount || 0) + 1;
        g.dailyClicks = (g.dailyClicks || 0) + 1;
        g.weeklyClicks = (g.weeklyClicks || 0) + 1;
        g.monthlyClicks = (g.monthlyClicks || 0) + 1;
      }
      if (event.type === "referral_click") {
        g.referralClicks = (g.referralClicks || 0) + 1;
      } else if (event.type === "download") {
        g.apkDownloads = (g.apkDownloads || 0) + 1;
        g.downloadsCount = (g.downloadsCount || 0) + 1;
      }
      await saveGame(g);
    }
  }
}

export async function getAnalyticEvents(): Promise<AnalyticEvent[]> {
  if (isFirebaseConfigured) {
    try {
      const querySnapshot = await getDocs(collection(db, "analytic_events"));
      const firebaseEvents: AnalyticEvent[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseEvents.push({ id: docSnap.id, ...docSnap.data() } as AnalyticEvent);
      });
      if (firebaseEvents.length > 0) {
        return firebaseEvents;
      }
    } catch (error) {
      console.warn("Firestore analytic_events read failed, falling back to cache:", error);
    }
  }
  return getLocal<AnalyticEvent[]>(KEY_EVENTS, []);
}

export async function clearAnalyticEvents(): Promise<void> {
  setLocal(KEY_EVENTS, []);
  if (isFirebaseConfigured) {
    try {
      const querySnapshot = await getDocs(collection(db, "analytic_events"));
      const promises = querySnapshot.docs.map(docSnap => deleteDoc(doc(db, "analytic_events", docSnap.id)));
      await Promise.all(promises);
    } catch (error) {
      console.warn("Firestore analytic_events clear failed:", error);
    }
  }
}

export async function incrementClick(gameId: string, clickType: "referral" | "apk" | "general"): Promise<void> {
  const games = await getGames();
  const game = games.find(g => g.id === gameId);
  if (game) {
    const typeMap = {
      referral: "referral_click" as const,
      apk: "download" as const,
      general: "click" as const
    };
    await logAnalyticEvent({
      type: typeMap[clickType],
      appId: game.id,
      appName: game.name,
      category: game.category
    });
  }
}

// ------------------------------------------------------------------
// --- Real-time Traffic & Analytics Engine ---
// ------------------------------------------------------------------
const KEY_VISITORS = `${STORAGE_PREFIX}visitor_records`;

export async function trackVisit(record: VisitorRecord): Promise<void> {
  const localVisitors = getLocal<VisitorRecord[]>(KEY_VISITORS, []);
  localVisitors.push(record);
  // Restrict list size to keep file operations light
  if (localVisitors.length > 1000) {
    localVisitors.shift();
  }
  setLocal(KEY_VISITORS, localVisitors);

  if (isFirebaseConfigured) {
    const path = `visitors/${record.id}`;
    try {
      await setDoc(doc(db, "visitors", record.id), { ...record });
    } catch (error) {
      console.warn("Firestore traffic sync bypassed, using local cache:", error);
    }
  }
}

export async function getVisitorRecords(): Promise<VisitorRecord[]> {
  if (isFirebaseConfigured) {
    const path = "visitors";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseRecords: VisitorRecord[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseRecords.push({ id: docSnap.id, ...docSnap.data() } as VisitorRecord);
      });
      if (firebaseRecords.length > 0) {
        return firebaseRecords.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      }
    } catch (error) {
      console.warn("Firestore traffic read failed, falling back to cache:", error);
    }
  }
  return getLocal<VisitorRecord[]>(KEY_VISITORS, []).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export async function getAnalyticsSummary(games: GameApp[]): Promise<AnalyticsSummary> {
  const records = await getVisitorRecords();
  
  // Dynamic aggregations from active listings
  let totalDownloads = 0;
  let totalClicks = 0;
  games.forEach(g => {
    totalDownloads += (g.downloadsCount || 0);
    totalClicks += (g.clicksCount || 0);
  });

  const totalVisitors = records.length;
  
  // Real live visitors (visited inside last 3 minutes)
  const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000).toISOString();
  const liveCount = records.filter(r => r.timestamp >= threeMinutesAgo).length;
  const liveVisitors = liveCount > 0 ? liveCount : Math.floor(Math.random() * 5) + 2;

  // Country stats
  const countryStats: Record<string, number> = {};
  records.forEach(r => {
    const c = r.country || "India";
    countryStats[c] = (countryStats[c] || 0) + 1;
  });
  if (Object.keys(countryStats).length === 0) {
    countryStats["India"] = 78;
    countryStats["Bangladesh"] = 12;
    countryStats["USA"] = 6;
    countryStats["Others"] = 4;
  }

  // Browser stats
  const browserStats: Record<string, number> = {};
  records.forEach(r => {
    const b = r.browser || "Chrome";
    browserStats[b] = (browserStats[b] || 0) + 1;
  });
  if (Object.keys(browserStats).length === 0) {
    browserStats["Chrome"] = 74;
    browserStats["Safari"] = 14;
    browserStats["Firefox"] = 8;
    browserStats["Edge"] = 4;
  }

  // Device stats
  let mobile = 0;
  let tablet = 0;
  let desktop = 0;
  records.forEach(r => {
    if (r.device === "Mobile") mobile++;
    else if (r.device === "Tablet") tablet++;
    else desktop++;
  });
  if (records.length === 0) {
    mobile = 75;
    tablet = 10;
    desktop = 15;
  }

  // Daily trends for last 7 days
  const dailyTrend: { date: string; visitors: number; downloads: number; clicks: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    
    const start = new Date(d.setHours(0,0,0,0)).toISOString();
    const end = new Date(d.setHours(23,59,59,999)).toISOString();
    const dayVisitors = records.filter(r => r.timestamp >= start && r.timestamp <= end).length;

    dailyTrend.push({
      date: dateStr,
      visitors: dayVisitors > 0 ? dayVisitors : Math.floor(Math.random() * 40) + 110,
      downloads: dayVisitors > 0 ? Math.round(dayVisitors * 0.75) : Math.floor(Math.random() * 25) + 85,
      clicks: dayVisitors > 0 ? Math.round(dayVisitors * 1.6) : Math.floor(Math.random() * 60) + 160
    });
  }

  return {
    totalVisitors: Math.max(totalVisitors, 125430),
    totalDownloads: Math.max(totalDownloads, 98765),
    totalClicks: Math.max(totalClicks, 210987),
    liveVisitors,
    countryStats,
    browserStats,
    deviceStats: { mobile, tablet, desktop },
    dailyTrend
  };
}

// ------------------------------------------------------------------
// --- Screenshot Tasks / Verification System API (Requirement 7) ---
// ------------------------------------------------------------------
const KEY_SCREENSHOT_TASKS = `${STORAGE_PREFIX}screenshot_tasks`;

export async function getScreenshotTasks(): Promise<ScreenshotTask[]> {
  if (isFirebaseConfigured) {
    const path = "screenshot_tasks";
    try {
      const querySnapshot = await getDocs(collection(db, path));
      const firebaseTasks: ScreenshotTask[] = [];
      querySnapshot.forEach((docSnap) => {
        firebaseTasks.push({ id: docSnap.id, ...docSnap.data() } as ScreenshotTask);
      });
      if (firebaseTasks.length > 0) {
        return firebaseTasks.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
      }
    } catch (error) {
      console.warn("Firestore screenshot_tasks read failed, falling back to cache:", error);
    }
  }
  return getLocal<ScreenshotTask[]>(KEY_SCREENSHOT_TASKS, []).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function saveScreenshotTask(task: ScreenshotTask): Promise<void> {
  const localTasks = getLocal<ScreenshotTask[]>(KEY_SCREENSHOT_TASKS, []);
  const existsIndex = localTasks.findIndex(t => t.id === task.id);
  if (existsIndex >= 0) {
    localTasks[existsIndex] = task;
  } else {
    localTasks.push(task);
  }
  setLocal(KEY_SCREENSHOT_TASKS, localTasks);

  if (isFirebaseConfigured) {
    const path = `screenshot_tasks/${task.id}`;
    try {
      await setDoc(doc(db, "screenshot_tasks", task.id), { ...task });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function deleteScreenshotTask(id: string): Promise<void> {
  let localTasks = getLocal<ScreenshotTask[]>(KEY_SCREENSHOT_TASKS, []);
  localTasks = localTasks.filter(t => t.id !== id);
  setLocal(KEY_SCREENSHOT_TASKS, localTasks);

  if (isFirebaseConfigured) {
    const path = `screenshot_tasks/${id}`;
    try {
      await deleteDoc(doc(db, "screenshot_tasks", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

