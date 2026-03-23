import { useState, useRef, useEffect, useCallback, ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  icon?: ReactNode;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  id?: string;
}

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
  className,
  error,
  id,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  const selected = options.find(o => o.value === value);

  const updatePos = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 6, left: rect.left, width: rect.width });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [isOpen, updatePos]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        onClick={() => setIsOpen(v => !v)}
        className={cn(
          "w-full h-11 flex items-center gap-3 px-4 rounded-xl border text-sm text-left transition-all duration-300 outline-none active:scale-[0.995]",
          "bg-white/[0.04]",
          isOpen
            ? "border-primary/50 shadow-[0_0_0_3px_rgba(255,122,0,0.07),0_0_20px_rgba(255,122,0,0.07)]"
            : error
            ? "border-destructive/50 shadow-[0_0_0_3px_rgba(239,68,68,0.06)]"
            : "border-white/[0.08] hover:border-white/[0.15] hover:bg-white/[0.06]"
        )}
      >
        {selected?.icon && (
          <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
            {selected.icon}
          </span>
        )}
        <span className="flex-1 min-w-0 flex items-baseline gap-2 overflow-hidden">
          {selected ? (
            <>
              <span className="text-white/90 font-medium truncate">{selected.label}</span>
              {selected.sublabel && (
                <span className="text-[11px] text-muted-foreground/45 tracking-wide truncate flex-shrink-0">
                  {selected.sublabel}
                </span>
              )}
            </>
          ) : (
            <span className="text-muted-foreground/50">{placeholder}</span>
          )}
        </span>
        <span className={cn("flex-shrink-0 text-muted-foreground/40 transition-transform duration-300", isOpen && "rotate-180")}>
          <ChevronDown size={15} />
        </span>
      </button>

      {isOpen && createPortal(
        <div
          ref={dropdownRef}
          style={{
            position: "fixed",
            top: pos.top,
            left: pos.left,
            width: pos.width,
            zIndex: 9999,
            background: "linear-gradient(160deg, rgba(16,22,40,0.99) 0%, rgba(10,14,28,0.99) 100%)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.05), 0 4px 20px rgba(0,0,0,0.45)",
            animation: "selectDropIn 0.2s ease-out",
          }}
          className="rounded-xl border border-white/[0.07] max-h-[320px] overflow-y-auto"
        >
          <div className="p-1.5 space-y-0.5">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => { onChange(option.value); setIsOpen(false); }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-all duration-200 outline-none border",
                    isSelected
                      ? "bg-primary/[0.12] text-primary border-primary/[0.22] shadow-[0_0_12px_rgba(255,122,0,0.08)]"
                      : "text-white/65 border-transparent hover:text-white/90 hover:bg-white/[0.05] hover:translate-x-[3px]"
                  )}
                >
                  {option.icon && (
                    <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-white/[0.05] border border-white/[0.06] flex items-center justify-center">
                      {option.icon}
                    </span>
                  )}
                  <span className="flex-1 min-w-0">
                    <span className={cn("block font-semibold tracking-tight", isSelected ? "text-primary" : "text-white/85")}>
                      {option.label}
                    </span>
                    {option.sublabel && (
                      <span className="text-[10px] text-muted-foreground/45 block mt-0.5 tracking-wide">
                        {option.sublabel}
                      </span>
                    )}
                  </span>
                  {isSelected && (
                    <span className="flex-shrink-0 text-primary">
                      <Check size={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
