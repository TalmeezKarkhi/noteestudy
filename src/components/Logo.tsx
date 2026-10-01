interface LogoProps {
  variant?: "full" | "symbol";
  className?: string;
  symbolClassName?: string;
  textClassName?: string;
}

export function Logo({ variant = "full", className = "", symbolClassName = "", textClassName = "" }: LogoProps) {
  if (variant === "symbol") {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <LogoSymbol className={symbolClassName} />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <LogoSymbol className={symbolClassName} />
      <span className={`font-heading font-600 text-charcoal dark:text-ivory tracking-tight ${textClassName}`}>
        Notee
      </span>
    </div>
  );
}

function LogoSymbol({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className || "w-8 h-8"}
      aria-label="Notee logo"
    >
      {/* Notebook base */}
      <rect x="8" y="6" width="32" height="38" rx="6" fill="#7c3aed" />
      {/* Page */}
      <rect x="11" y="9" width="26" height="32" rx="3" fill="#faf8f3" />
      {/* Purple margin line */}
      <line x1="16" y1="9" x2="16" y2="41" stroke="#7c3aed" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      {/* Notebook lines */}
      <line x1="20" y1="16" x2="33" y2="16" stroke="#7c3aed" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      <line x1="20" y1="22" x2="33" y2="22" stroke="#7c3aed" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      <line x1="20" y1="28" x2="30" y2="28" stroke="#7c3aed" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      {/* Pencil tip accent */}
      <path d="M30 34 L36 28 L38 30 L32 36 Z" fill="#7c3aed" opacity="0.8" />
      <circle cx="33" cy="33" r="2" fill="#faf8f3" />
      {/* Spiral binding */}
      <circle cx="8" cy="14" r="2" fill="#6d28d9" />
      <circle cx="8" cy="24" r="2" fill="#6d28d9" />
      <circle cx="8" cy="34" r="2" fill="#6d28d9" />
    </svg>
  );
}

export { LogoSymbol };
