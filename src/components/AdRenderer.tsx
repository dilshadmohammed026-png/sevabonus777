import React, { useEffect, useRef, useState } from "react";
import { Advertisement } from "../types";
import { logAnalyticEvent } from "../dbService";

interface AdRendererProps {
  ads: Advertisement[];
  position: string;
  className?: string;
}

export function AdRenderer({ ads, position, className = "" }: AdRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentAd, setCurrentAd] = useState<Advertisement | null>(null);
  const [failedAdIds, setFailedAdIds] = useState<string[]>([]);
  const lastTrackedAdId = useRef<string>("");

  // Detect current device category
  const [deviceType, setDeviceType] = useState<"Mobile" | "Tablet" | "Desktop">("Desktop");

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setDeviceType("Mobile");
      } else if (width < 1024) {
        setDeviceType("Tablet");
      } else {
        setDeviceType("Desktop");
      }
    };
    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  // Filter and select the best ad for this position based on parameters and exclude failures
  useEffect(() => {
    if (!ads || ads.length === 0) {
      setCurrentAd(null);
      return;
    }

    const nowStr = new Date().toISOString();

    // 1. Filter ads for this exact position and active status
    const matchingAds = ads.filter((ad) => {
      // Exclude failed ads
      if (failedAdIds.includes(ad.id)) return false;

      const isMatch = (ad.placement === position || ad.position === position) && ad.isActive;
      if (!isMatch) return false;

      // 2. Check Device targeting
      if (ad.targetDevice && ad.targetDevice !== "All" && ad.targetDevice !== deviceType) {
        return false;
      }

      // 3. Check Scheduling (start/end date)
      if (ad.startDate && nowStr < ad.startDate) return false;
      if (ad.endDate && nowStr > ad.endDate) return false;

      return true;
    });

    if (matchingAds.length === 0) {
      setCurrentAd(null);
      return;
    }

    // 4. Implement Priority and Ad Rotation
    const sortedByPriority = [...matchingAds].sort((a, b) => {
      const priA = a.priority !== undefined ? Number(a.priority) : 1;
      const priB = b.priority !== undefined ? Number(b.priority) : 1;
      return priB - priA; // highest priority first
    });

    const highestPriority = sortedByPriority[0].priority !== undefined 
      ? Number(sortedByPriority[0].priority) 
      : 1;

    const topAds = sortedByPriority.filter((ad) => {
      const pri = ad.priority !== undefined ? Number(ad.priority) : 1;
      return pri === highestPriority;
    });

    const randomIndex = Math.floor(Math.random() * topAds.length);
    setCurrentAd(topAds[randomIndex]);
  }, [ads, position, deviceType, failedAdIds]);

  // Handle HTML/JS script injection & error detection
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";

    if (!currentAd) return;

    // Track ad impression (avoid duplicate logs for the same ad id session)
    if (lastTrackedAdId.current !== currentAd.id) {
      lastTrackedAdId.current = currentAd.id;
      logAnalyticEvent({
        type: "ad_impression",
        adId: currentAd.id,
        adPosition: position
      }).catch(err => console.warn("Failed to log ad impression:", err));
    }

    const adCode = currentAd.content || currentAd.code || "";
    const adType = currentAd.type || "HTML";

    let checkTimeout: NodeJS.Timeout;

    if (adType === "Image" || adType === "Url") {
      const link = document.createElement("a");
      link.href = currentAd.targetUrl || "#";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "block w-full h-full relative group cursor-pointer";

      const img = document.createElement("img");
      img.src = adCode;
      img.alt = currentAd.description || "Sponsored Advertisement";
      img.className = "w-full h-auto object-contain rounded-2xl mx-auto border border-amber-500/10 shadow-lg group-hover:border-amber-500/30 transition-all duration-300";
      
      // Image error handling fallback
      img.onerror = () => {
        console.warn(`Ad Image load failed for Ad: ${currentAd.id}. Rotating...`);
        setFailedAdIds(prev => [...prev, currentAd.id]);
      };

      const sponsoredTag = document.createElement("span");
      sponsoredTag.innerText = "SPONSORED";
      sponsoredTag.className = "absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-[8px] font-black text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest";

      link.appendChild(img);
      link.appendChild(sponsoredTag);
      container.appendChild(link);
    } else if (adType === "Iframe") {
      const iframe = document.createElement("iframe");
      iframe.src = adCode;
      iframe.title = currentAd.description || "Advertisement";
      iframe.className = "w-full border-0 rounded-2xl bg-black/20";
      iframe.style.height = position === "Sidebar" ? "250px" : "90px";
      iframe.setAttribute("scrolling", "no");
      
      iframe.onerror = () => {
        console.warn(`Ad iframe load failed for Ad: ${currentAd.id}. Rotating...`);
        setFailedAdIds(prev => [...prev, currentAd.id]);
      };

      container.appendChild(iframe);
    } else {
      // Render AdSense, GPT, JavaScript, or general HTML ads
      try {
        const wrapper = document.createElement("div");
        wrapper.className = "w-full overflow-hidden flex justify-center items-center relative min-h-[50px]";
        wrapper.innerHTML = adCode;

        // Dynamic script execution
        const scripts = Array.from(wrapper.getElementsByTagName("script"));
        scripts.forEach((oldScript) => {
          try {
            const newScript = document.createElement("script");
            Array.from(oldScript.attributes).forEach((attr) => {
              newScript.setAttribute(attr.name, attr.value);
            });
            newScript.text = oldScript.text;
            newScript.onerror = () => {
              console.warn(`Script load failed for Ad: ${currentAd?.id}`);
              if (currentAd) {
                setFailedAdIds(prev => [...prev, currentAd.id]);
              }
            };
            oldScript.parentNode?.replaceChild(newScript, oldScript);
          } catch (scriptErr) {
            console.warn("Ad script compilation failed:", scriptErr);
          }
        });

        container.appendChild(wrapper);

        // Fail-safe height check for script/adsense failure (e.g. adblocker or no fill)
        // Check after 2 seconds if the element container height remains 0
        checkTimeout = setTimeout(() => {
          if (container.offsetHeight === 0 || wrapper.offsetHeight === 0) {
            console.warn(`AdSense or script rendered 0 height for Ad: ${currentAd?.id}. Assuming no-fill/blocked and rotating...`);
            if (currentAd) {
              setFailedAdIds(prev => [...prev, currentAd.id]);
            }
          }
        }, 2000);

      } catch (wrapperErr) {
        console.error("Unable to render raw HTML advertisement element:", wrapperErr);
        setFailedAdIds(prev => [...prev, currentAd.id]);
      }
    }

    return () => {
      if (checkTimeout) clearTimeout(checkTimeout);
    };
  }, [currentAd, position]);

  // Handle ad clicks
  const handleAdClick = () => {
    if (!currentAd) return;
    logAnalyticEvent({
      type: "ad_click",
      adId: currentAd.id,
      adPosition: position
    }).catch(err => console.warn("Failed to log ad click:", err));
  };

  if (!currentAd) return null;

  return (
    <div 
      className={`relative overflow-hidden w-full text-center transition-all duration-500 border border-amber-500/10 bg-gradient-to-r from-emerald-950/10 to-dark-navy/20 backdrop-blur-md rounded-2xl shadow-xl hover:shadow-amber-500/5 ${className}`}
      onClick={handleAdClick}
    >
      <div className="absolute top-1 left-2 flex items-center gap-1 z-10 pointer-events-none">
        <span className="text-[7px] font-black text-amber-500/60 tracking-widest uppercase">AD</span>
        <span className="h-1 w-1 rounded-full bg-amber-500/50 animate-pulse" />
      </div>
      <div ref={containerRef} className="p-3 select-none" />
    </div>
  );
}
