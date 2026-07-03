import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Play, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { PromoBanner } from "../types";

interface BannerCarouselProps {
  banners: PromoBanner[];
  onOpenGameDetails: (gameId: string) => void;
}

export const BannerCarousel: React.FC<BannerCarouselProps> = ({
  banners,
  onOpenGameDetails
}) => {
  const activeBanners = banners.filter(b => b.isActive && (b.position === "Hero" || b.position === "Slider"));
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto scroll effect
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  if (activeBanners.length === 0) {
    // Elegant fallback layout if no banners are uploaded
    return (
      <div className="relative mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative h-[220px] w-full overflow-hidden rounded-3xl border border-emerald-500/15 bg-gradient-to-r from-zinc-950 via-[#01140a] to-zinc-950 p-8 flex flex-col justify-center items-center text-center shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)]" />
          <CrownIcon className="h-10 w-10 text-amber-400 mb-3 animate-pulse" />
          <h2 className="font-display font-black text-xl tracking-wider text-white">INDIA'S ULTIMATE GAMING HUB</h2>
          <p className="text-[11px] text-zinc-400 max-w-md mt-1 leading-relaxed uppercase tracking-wider font-outfit">
            Discover • Download • Play • Win instantly. Safe & secure referral clients compiled directly.
          </p>
        </div>
      </div>
    );
  }

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? activeBanners.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === activeBanners.length - 1 ? 0 : prev + 1));
  };

  const curr = activeBanners[currentIndex];

  const handleBannerClick = () => {
    if (curr.gameId) {
      onOpenGameDetails(curr.gameId);
    } else if (curr.targetUrl) {
      if (curr.targetUrl.startsWith("#")) {
        // smooth scroll fallback
        const element = document.querySelector(curr.targetUrl);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        window.open(curr.targetUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <div className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
      
      {/* Glow highlight frame */}
      <div 
        onClick={handleBannerClick}
        className="group relative h-[280px] w-full overflow-hidden rounded-3xl border border-emerald-500/25 bg-zinc-950 shadow-2xl md:h-[400px] cursor-pointer"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={curr.id}
            initial={{ opacity: 0, scale: 1.01 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 h-full w-full"
          >
            {/* Background Image with optimized brightness for readability */}
            <img
              src={curr.imageUrl}
              alt={curr.title}
              className="h-full w-full object-cover brightness-40 transition-transform duration-700 group-hover:scale-103"
            />

            {/* Premium Pink/Navy Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-dark-black via-[#01140a]/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-dark-black/80 via-transparent to-transparent" />

            {/* Glowing Accent Spot */}
            <div className="absolute top-1/4 right-1/4 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl group-hover:bg-emerald-500/15 transition-all" />

            {/* Banner Text Contents */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 flex flex-col justify-end max-w-3xl">
              <span className="mb-2.5 flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-[9px] font-black uppercase tracking-widest text-amber-400 border border-emerald-500/30 animate-pulse">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>LATEST BONUS BANNER</span>
              </span>

              <h2 className="font-outfit text-2xl font-black tracking-tight text-white md:text-4xl lg:text-5xl uppercase leading-tight text-glow-amber">
                {curr.title}
              </h2>

              <p className="mt-2 text-xs md:text-sm text-zinc-300 max-w-xl font-outfit uppercase tracking-wider leading-relaxed">
                {curr.subtitle}
              </p>

              <div className="mt-6 flex items-center gap-3">
                <button
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-black shadow-lg shadow-amber-500/20 transition-all transform hover:scale-103"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBannerClick();
                  }}
                >
                  <Play className="h-3.5 w-3.5 fill-black text-black" />
                  <span>{curr.gameId ? "Explore App" : "Claim Reward"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel indicators */}
        {activeBanners.length > 1 && (
          <>
            <div className="absolute bottom-6 right-10 hidden items-center gap-1.5 z-10 md:flex bg-dark-black/40 px-3 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
              {activeBanners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentIndex 
                      ? "w-6 bg-amber-400" 
                      : "w-2 bg-zinc-600 hover:bg-zinc-500"
                  }`}
                />
              ))}
            </div>

            {/* Left / Right Arrows */}
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/10 bg-dark-black/70 text-zinc-400 hover:text-white hover:border-emerald-500/30 transition-all z-10 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/10 bg-dark-black/70 text-zinc-400 hover:text-white hover:border-emerald-500/30 transition-all z-10 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// Simple visual crown helper
function CrownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z" />
      <path d="M5 20h14" />
    </svg>
  );
}
