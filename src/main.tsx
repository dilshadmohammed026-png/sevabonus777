import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Safe window.alert fallback for sandboxed iframe environments
if (typeof window !== "undefined") {
  const originalAlert = window.alert;
  window.alert = function (message) {
    console.log("📝 Sandboxed Alert Intercepted:", message);
    try {
      const toastId = "sandboxed-toast-alert-container";
      let container = document.getElementById(toastId);
      if (!container) {
        container = document.createElement("div");
        container.id = toastId;
        container.style.position = "fixed";
        container.style.bottom = "24px";
        container.style.right = "24px";
        container.style.zIndex = "999999";
        container.style.display = "flex";
        container.style.flexDirection = "column";
        container.style.gap = "10px";
        container.style.pointerEvents = "none";
        document.body.appendChild(container);
      }

      const toast = document.createElement("div");
      toast.style.pointerEvents = "auto";
      toast.style.backgroundColor = "#09090b";
      toast.style.color = "#ffffff";
      toast.style.border = "1px solid rgba(236, 72, 153, 0.4)";
      toast.style.borderRadius = "14px";
      toast.style.padding = "14px 20px";
      toast.style.fontSize = "12px";
      toast.style.fontWeight = "bold";
      toast.style.boxShadow = "0 10px 25px -5px rgba(0, 0, 0, 0.7), 0 0 15px rgba(236, 72, 153, 0.15)";
      toast.style.transition = "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(20px)";
      toast.style.maxWidth = "350px";
      toast.style.fontFamily = "system-ui, -apple-system, sans-serif";
      toast.style.display = "flex";
      toast.style.alignItems = "center";
      toast.style.justifyContent = "space-between";
      toast.style.gap = "14px";

      const textSpan = document.createElement("span");
      textSpan.innerText = message || "";
      toast.appendChild(textSpan);

      const closeBtn = document.createElement("button");
      closeBtn.innerText = "✕";
      closeBtn.style.background = "none";
      closeBtn.style.border = "none";
      closeBtn.style.color = "rgba(255,255,255,0.4)";
      closeBtn.style.cursor = "pointer";
      closeBtn.style.fontSize = "12px";
      closeBtn.style.padding = "2px 5px";
      closeBtn.style.fontWeight = "bold";
      closeBtn.onclick = () => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
        setTimeout(() => toast.remove(), 300);
      };
      toast.appendChild(closeBtn);

      container.appendChild(toast);

      // Trigger transition
      setTimeout(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
      }, 50);

      // Auto dismiss after 4 seconds
      setTimeout(() => {
        if (toast.parentNode) {
          toast.style.opacity = "0";
          toast.style.transform = "translateY(-10px)";
          setTimeout(() => toast.remove(), 300);
        }
      }, 4000);
    } catch (err) {
      try {
        originalAlert.call(window, message);
      } catch (originalErr) {
        console.warn("Original alert failed to execute:", originalErr);
      }
    }
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

