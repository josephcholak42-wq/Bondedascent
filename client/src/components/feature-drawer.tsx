import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FeatureDrawerProps {
  title: string;
  icon: React.ReactNode;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function FeatureDrawer({ title, icon, count, defaultOpen = false, children }: FeatureDrawerProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className="border border-white/[0.07] rounded-xl overflow-hidden bg-[#0d0d0f]"
      data-testid={`drawer-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-3 cursor-pointer transition-colors ${
          isOpen ? "bg-white/[0.03]" : "hover:bg-white/[0.02]"
        }`}
        data-testid={`drawer-toggle-${title.toLowerCase().replace(/\s+/g, "-")}`}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-zinc-400">{icon}</span>
          <span className="text-xs font-semibold text-zinc-200">{title}</span>
          {count !== undefined && count > 0 && (
            <span className="min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-600/80 text-[10px] font-semibold text-white px-1.5">
              {count}
            </span>
          )}
        </div>
        <ChevronDown data-icon-tone="neutral"
          size={15}
          className={`text-zinc-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className="grid transition-all duration-200"
        style={{
          gridTemplateRows: isOpen ? "1fr" : "0fr",
        }}
      >
        <div className="overflow-hidden">
          <div className="px-3.5 pb-3.5 pt-1 border-t border-white/[0.05]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
