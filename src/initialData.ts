import { GameApp, PromoBanner, WebsiteSettings, Advertisement, FeatureToggles, WinnerItem, AdminLog } from "./types";

export const INITIAL_GAMES: GameApp[] = [];

export const INITIAL_BANNERS: PromoBanner[] = [
  {
    id: "b1",
    title: "100% WELCOME BONUS - SEVA BONUS 777",
    subtitle: "Register through verified portals to double your starter assets instantly. Limited time offer!",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
    targetUrl: "#exclusive-bonus",
    position: "Hero",
    order: 1,
    isActive: true
  },
  {
    id: "b3",
    title: "Double Referral Commission Active",
    subtitle: "Share the SEVA BONUS 777 index links and pocket up to 30% revenue shares instantly.",
    imageUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=1200&auto=format&fit=crop&q=80",
    targetUrl: "#refer_program",
    position: "Offer",
    order: 3,
    isActive: true
  }
];

export const INITIAL_SETTINGS: WebsiteSettings = {
  id: "global",
  siteName: "SEVA BONUS 777",
  siteLogo: "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=80&auto=format&fit=crop&q=60",
  siteFavicon: "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=32&auto=format&fit=crop&q=60",
  siteDescription: "India's Ultimate Premium Gaming Hub. Download verified rummy, slots, poker, fantasy apps, and color prediction clients with exclusive bonus codes.",
  supportEmail: "dilshadmohammed026@gmail.com",
  supportTelegramUrl: "https://t.me/sevabonus777",
  supportDiscordUrl: "https://discord.gg/sevabonus777",
  announcement: "🔥 SEVA BONUS EXCLUSIVE: Double referral rewards are active this week! Invite friends to claim premium rewards.",
  showAnnouncement: true,
  maintenanceMode: false,
  customFooterText: "© 2026 SEVA BONUS 777. All Rights Reserved. Verified Secure Gaming referrals under license code 777-XYZ.",
  globalReferralCode: "SEVA777",
  primaryColor: "pink",
  secondaryColor: "emerald",
  backgroundColor: "black",
  heroImage: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1600&auto=format&fit=crop&q=80",
  fontFamily: "Space Grotesk",
  buttonStyle: "glow",
  cardStyle: "glassmorphism",
  borderRadius: "16px",
  glassEffect: true,
  currentLanguage: "en"
};

export const INITIAL_ADVERTISEMENTS: Advertisement[] = [
  {
    id: "ad1",
    position: "Header",
    type: "HTML",
    content: "<div class='bg-gradient-to-r from-emerald-950 via-emerald-800 to-zinc-950 border-b border-emerald-500/20 text-amber-400 text-[10px] text-center py-1.5 font-bold uppercase tracking-wider'>⭐ SEVA DOUBLE CASHOUT BOOST: Play with SEVA777 code and earn instant 2x cash drops! ⭐</div>",
    isActive: true
  },
  {
    id: "ad2",
    position: "Hero",
    type: "Image",
    content: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=1200&auto=format&fit=crop&q=80",
    targetUrl: "https://winzo.onelink.me/7325478/seva777",
    isActive: true
  },
  {
    id: "ad3",
    position: "HomepageMiddle",
    type: "HTML",
    content: "<div class='rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 text-center'><p class='text-xs font-bold text-amber-400 uppercase tracking-widest mb-1'>Weekly Referral Leaderboard Sponsor</p><p class='text-[11px] text-zinc-300'>Claim an additional ₹15,000 on pool leaderboards using active sponsor codes. Fully verified under Fair-Play laws.</p></div>",
    isActive: true
  },
  {
    id: "ad4",
    position: "StickyBottom",
    type: "HTML",
    content: "<div class='bg-zinc-950/95 border-t border-emerald-500/30 px-4 py-2.5 flex items-center justify-between gap-4 shadow-2xl'><div class='flex items-center gap-2'><span class='h-2 w-2 rounded-full bg-emerald-500 animate-ping'></span><p class='text-[11px] font-bold text-white uppercase tracking-wider'>100% WELCOME BONUS IN SEVA BONUS 777 DIRECTORY</p></div><a href='#claim-now' class='rounded bg-gradient-to-r from-amber-500 to-yellow-500 text-black px-3 py-1 text-[10px] font-black uppercase shadow-lg shadow-amber-500/10 transition-all'>Claim Now</a></div>",
    isActive: true
  }
];

export const INITIAL_FEATURE_TOGGLES: FeatureToggles = {
  advertisements: true,
  apkDownload: true,
  referralDownload: true,
  userSignup: false,
  userLogin: false,
  blog: true,
  faq: true,
  notifications: true,
  winners: true,
  showWinners: true,
  maintenanceMode: false,
  languageSwitch: true,
  search: true,
  categories: true,
  analytics: true
};

export const INITIAL_WINNERS: WinnerItem[] = [
  {
    id: "w1",
    username: "dilsh***",
    gameName: "RummyCircle",
    amount: "₹45,200",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60",
    timestamp: "2 mins ago"
  },
  {
    id: "w2",
    username: "rahul_v***",
    gameName: "WinZO Gold",
    amount: "₹18,500",
    avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=60",
    timestamp: "5 mins ago"
  }
];

export const INITIAL_ADMIN_LOGS: AdminLog[] = [
  {
    id: "log1",
    timestamp: "2026-07-01 09:12:05",
    adminEmail: "dilshadmohammed026@gmail.com",
    action: "System Initialized with zero demo apps. Waiting for user input.",
    ipAddress: "192.168.1.1"
  }
];
