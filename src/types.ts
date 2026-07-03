export interface GameApp {
  id: string;
  name: string;
  category: string;
  iconUrl: string;
  bannerUrl: string;
  thumbnailUrl?: string;
  rating?: number;
  shortDescription: string;
  longDescription: string;
  features: string[];
  tags: string[];
  referralUrl: string;
  apkUrl: string;
  websiteUrl?: string;
  playStoreUrl?: string;
  apkImageUrl?: string;
  apkSize: string;
  version: string;
  changelog: string;
  releaseDate: string;
  bonusAmount: string; // e.g. "₹51 Bonus"
  signupBonus?: string;
  welcomeBonus?: string;
  maxWithdrawal?: string;
  minWithdrawal?: string;
  referralBonus?: string;
  isVerified: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isTop3?: boolean;
  isVIP?: boolean;
  isAPK: boolean;
  isActive: boolean;
  isDraft?: boolean;
  showBanner?: boolean;
  reviewsCount: number;
  downloadsCount: number;
  clicksCount: number;
  createdAt: string;

  // Analytics breakdown
  referralClicks: number;
  apkDownloads: number;
  dailyClicks: number;
  weeklyClicks: number;
  monthlyClicks: number;

  seoTitle?: string;
  seoDescription?: string;

  // Reward Task System (Requirement 6)
  taskReward?: string;
  taskRequiredLevel?: string;
  taskWaitingTime?: string;
  featuredOrder?: number;
}

export interface ScreenshotTask {
  id: string;
  appId: string;
  appName: string;
  userId: string; // Storing the user email address
  upiId?: string; // Optional UPI ID for payout
  screenshotUrl?: string; // Base64 or optimized image URL
  status: "Joined" | "Assigned" | "Submitted" | "Approved" | "Rejected" | "Paid" | "Pending";
  rejectionReason?: string;
  submittedAt: string;
  assignedAt?: string;
  reviewedAt?: string;
  rewardAmount?: string;
  requiredLevel?: string;
  timeLimit?: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  targetUrl: string;
  gameId?: string;
  position: "Hero" | "Homepage" | "Offer" | "Slider" | "Popup" | "Footer" | "Floating";
  order: number;
  isActive: boolean;
}

export interface WebsiteSettings {
  id: string;
  siteName: string;
  siteLogo: string;
  siteFavicon: string;
  siteDescription: string;
  supportEmail: string;
  supportTelegramUrl?: string;
  supportDiscordUrl?: string;
  announcement: string;
  showAnnouncement: boolean;
  maintenanceMode: boolean;
  customFooterText: string;
  globalReferralCode?: string;

  // Theme settings
  primaryColor: string; // Hex code or tailwind color class prefix
  secondaryColor: string;
  backgroundColor: string;
  heroImage: string;
  fontFamily: "Inter" | "Space Grotesk" | "JetBrains Mono" | "Outfit" | "Playfair Display";
  buttonStyle: "glow" | "flat" | "rounded" | "glass";
  cardStyle: "glassmorphism" | "solid" | "bordered";
  borderRadius: "0px" | "4px" | "8px" | "12px" | "16px" | "24px";
  glassEffect: boolean;

  // Language setting (Active/Current)
  currentLanguage: string; // 'en' | 'hi' etc
}

export interface Advertisement {
  id: string;
  position: "Header" | "Hero" | "HomepageTop" | "HomepageMiddle" | "HomepageBottom" | "CategoryPage" | "SearchPage" | "AppDetails" | "Footer" | "Popup" | "StickyBottom" | "Sidebar" | string;
  placement?: string; // Compatibility
  code?: string;      // Compatibility
  type: "HTML" | "JS" | "Image" | "Url" | string;
  content: string; // Paste code or image url
  targetUrl?: string; // If image, links here
  isActive: boolean;
  description?: string;
  targetDevice?: "All" | "Mobile" | "Tablet" | "Desktop" | string;
  startDate?: string;
  endDate?: string;
  priority?: number;
}

export interface FeatureToggles {
  advertisements: boolean;
  apkDownload: boolean;
  referralDownload: boolean;
  userSignup: boolean;
  userLogin: boolean;
  blog: boolean;
  faq: boolean;
  notifications: boolean;
  winners: boolean;
  showWinners?: boolean;
  maintenanceMode: boolean;
  languageSwitch: boolean;
  search: boolean;
  categories: boolean;
  analytics: boolean;
  supportHindi?: boolean;
  supportBengali?: boolean;
  supportTelugu?: boolean;
}

export interface AdminLog {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: string;
  ipAddress?: string;
  details?: string;   // Compatibility
  operator?: string;  // Compatibility
}

export interface WinnerItem {
  id: string;
  username: string; // e.g. "dilsh***"
  gameName: string;
  amount: string; // e.g. "₹45,200"
  amountWon?: string; // Compatibility
  avatarUrl?: string;
  timestamp: string;
}

export interface AuthState {
  user: {
    uid: string;
    email: string | null;
    displayName: string | null;
  } | null;
  isAdmin: boolean;
  loading: boolean;
}

export interface SuperAdminAccount {
  id: string;
  adminName: string;
  username?: string;   // Compatibility
  password?: string;   // Compatibility
  siteName?: string;   // Compatibility
  isRegistered?: boolean; // Compatibility
  email: string;
  passwordHash: string; // We can securely hash or store for verification in offline/online systems
  createdAt: string;
  avatarUrl?: string;
  authorizedEmails?: string[]; // Multiple emails authorized for login
  admins?: AdminAccount[]; // List of multiple administrative accounts
}

export interface AdminAccount {
  email: string;
  passwordHash: string;
  name: string;
  role: "Super Admin" | "Admin" | "Editor" | "Viewer";
  createdAt: string;
}

export interface VisitorRecord {
  id: string;
  timestamp: string;
  ip: string;
  country: string;
  browser: string;
  device: "Mobile" | "Tablet" | "Desktop";
  userAgent: string;
}

export interface AnalyticsSummary {
  totalVisitors: number;
  totalDownloads: number;
  totalClicks: number;
  liveVisitors: number;
  countryStats: Record<string, number>;
  browserStats: Record<string, number>;
  deviceStats: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  dailyTrend: {
    date: string;
    visitors: number;
    downloads: number;
    clicks: number;
  }[];
}

export interface AnalyticEvent {
  id: string;
  timestamp: string; // ISO String
  type: "click" | "download" | "referral_click" | "banner_click" | "share" | "view" | "ad_impression" | "ad_click";
  appId?: string; // Target App ID
  appName?: string; // Target App Name
  category?: string; // App Category
  adId?: string; // Target Ad ID
  adPosition?: string; // Target Ad Position (e.g. Header, Footer, Hero, etc.)
  country?: string;
  browser?: string;
  device?: string;
}


