"use client";

import { normalizeCategoryKey } from "@/lib/category-utils";

interface CategoryTabsProps {
  tabs: string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  primaryColor?: string;
}

export function CategoryTabs({
  tabs,
  activeTab,
  onTabChange,
  primaryColor = "#4A5D4E",
}: CategoryTabsProps) {
  return (
    <div className="sticky top-0 z-30 border-b border-gray-100 bg-[#F9F9F9]/95 backdrop-blur-md">
      <div className="hide-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        {tabs.map((tab) => {
          const isActive =
            normalizeCategoryKey(tab) === normalizeCategoryKey(activeTab);

          return (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "text-white shadow-sm"
                  : "bg-[#EDEDED] text-gray-700 hover:bg-[#E4E4E4]"
              }`}
              style={isActive ? { backgroundColor: primaryColor } : undefined}
            >
              {tab}
            </button>
          );
        })}
      </div>
    </div>
  );
}
