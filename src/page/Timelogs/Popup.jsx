import React, { useEffect } from "react";

export default function Popup({ open, onClose, title, width, children }) {
  // Prevent background scroll
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "auto";
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="
        fixed inset-0 z-[9999]
        flex items-center justify-center
        bg-black/40 
        transition-all duration-300
      "
      onClick={onClose}
    >
      <div
        className={`
          relative bg-base-100 rounded-xl shadow-2xl 
          p-4 md:p-6 mx-4 w-full ${width || "max-w-3xl"}
          max-h-[90vh] overflow-y-auto
          animate-popupShow
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-[var(--text-muted,#94a3b8)] hover:text-base-content cursor-pointer hover:bg-base-200 rounded p-1"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Title */}
        {title && (
          <h2 className="text-xl font-semibold mb-4 text-base-content">{title}</h2>
        )}

        {children}
      </div>
    </div>
  );
}
