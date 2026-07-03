import React, { useState, useRef } from "react";
import { Upload, X, RefreshCw, Trash2, CheckCircle } from "lucide-react";

interface ImageUploaderProps {
  label: string;
  value: string; // Base64 or Image URL
  onChange: (newValue: string) => void;
  aspectRatio: number; // e.g. 1 for logo, 16/9 for banner
  aspectRatioLabel?: string; // e.g. "1:1 Square", "16:9 Wide"
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  value,
  onChange,
  aspectRatio,
  aspectRatioLabel = "Custom"
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file) return;
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Unsupported file format! Please upload PNG, JPG, JPEG, or WEBP.");
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            
            // Define standard optimized sizes
            // Keep logos exactly 256x256 (for perfect 1:1 same size)
            // Keep banners 1000x562 or other widescreen targets
            const targetWidth = aspectRatio === 1 ? 256 : 1000;
            const targetHeight = Math.round(targetWidth / aspectRatio);
            
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              // Apply center cropping
              const sourceWidth = img.width;
              const sourceHeight = img.height;
              const sourceAspect = sourceWidth / sourceHeight;
              
              let drawWidth = targetWidth;
              let drawHeight = targetHeight;
              let offsetX = 0;
              let offsetY = 0;
              
              if (sourceAspect > aspectRatio) {
                // Image is wider than target aspect ratio
                drawWidth = targetHeight * sourceAspect;
                offsetX = (targetWidth - drawWidth) / 2;
              } else {
                // Image is taller than target aspect ratio
                drawHeight = targetWidth / sourceAspect;
                offsetY = (targetHeight - drawHeight) / 2;
              }
              
              ctx.clearRect(0, 0, targetWidth, targetHeight);
              ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
              
              // Compress to WEBP with 85% quality (excellent quality + small size)
              const optimizedBase64 = canvas.toDataURL("image/webp", 0.85);
              onChange(optimizedBase64);
            }
          } catch (err) {
            console.error("Image processing failed:", err);
            // Fallback to raw base64 if canvas drawing fails
            onChange(e.target.result as string);
          } finally {
            setIsProcessing(false);
          }
        };
        img.src = e.target.result as string;
      }
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-1.5 w-full">
      <span className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider block">
        {label} <span className="text-zinc-600 font-bold">({aspectRatioLabel})</span>
      </span>

      <div className="flex items-center gap-3 w-full">
        {!value ? (
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={triggerFileInput}
            className={`flex-1 border border-dashed rounded-xl flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all ${
              isDragging
                ? "border-amber-500 bg-amber-950/10 text-amber-500"
                : "border-white/10 bg-zinc-950/40 hover:border-emerald-500/30 text-zinc-400"
            }`}
          >
            {isProcessing ? (
              <div className="flex flex-col items-center gap-1.5">
                <RefreshCw className="h-4 w-4 animate-spin text-amber-400" />
                <span className="text-[10px] font-bold text-amber-400 uppercase">Processing...</span>
              </div>
            ) : (
              <>
                <Upload className="h-4 w-4 mb-1 text-zinc-500" />
                <span className="text-[9px] font-bold uppercase text-zinc-300">
                  Drag & Drop or click to upload
                </span>
              </>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files && handleFile(e.target.files[0])}
              accept="image/png, image/jpeg, image/jpg, image/webp"
              className="hidden"
            />
          </div>
        ) : (
          <div className="relative flex-1 rounded-xl border border-white/10 overflow-hidden bg-zinc-950/40 p-2 flex items-center gap-3">
            <div className="relative h-10 w-10 rounded-lg bg-black/40 overflow-hidden border border-white/5 flex items-center justify-center flex-shrink-0">
              <img
                src={value}
                alt="Upload preview"
                className="h-full w-full object-cover"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <span className="text-[9px] font-bold uppercase text-emerald-400 flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                <span>Ready & Optimized</span>
              </span>
              
              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={triggerFileInput}
                  className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-white text-[8px] font-bold uppercase rounded cursor-pointer flex items-center gap-0.5"
                >
                  <RefreshCw className="h-2 w-2" /> Replace
                </button>
                <button
                  type="button"
                  onClick={() => onChange("")}
                  className="px-2 py-0.5 bg-red-950/40 border border-red-500/20 hover:bg-red-950/80 text-red-400 text-[8px] font-bold uppercase rounded cursor-pointer flex items-center gap-0.5"
                >
                  <Trash2 className="h-2 w-2" /> Delete
                </button>
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files && handleFile(e.target.files[0])}
              accept="image/png, image/jpeg, image/jpg, image/webp"
              className="hidden"
            />
          </div>
        )}
      </div>
    </div>
  );
};
