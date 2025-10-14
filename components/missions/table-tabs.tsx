"use client";

import { TabKey } from "@/lib/types";
import { PHXSkeleton } from "phx-react";

export interface ITabItem {
  name: string;
  count: number;
  key: TabKey;
}

interface IProps {
  tabKey: string;
  tabs: ITabItem[];
  onChange: (tabKey: TabKey) => void;
  isLoading?: boolean;
}

export default function TableTabs({
  tabKey,
  tabs,
  onChange,
  isLoading = false,
}: Readonly<IProps>) {
  return isLoading ? (
    <div
      className={`grid grid-cols-1 flex-wrap gap-x-4 pb-4 md:grid-cols-${tabs.length}`}
    >
      {[...Array(tabs.length)].map((_, index) => (
        <PHXSkeleton key={index} className="pb-2" type="only-report" />
      ))}
    </div>
  ) : (
    <div
      className={`grid grid-cols-1 flex-wrap pb-4 md:grid-cols-${tabs.length}`}
    >
      {tabs.map((item) => (
        <button
          key={item.name}
          className={`w-full cursor-pointer rounded-xl px-5 py-6 transition-colors duration-200 ${
            tabKey === item.key ? "bg-gray-100" : "bg-white"
          } flex flex-col justify-between p-3`}
          onClick={() => onChange(item.key)}
          type="button"
        >
          <p className="text-gray-800 font-normal text-sm text-start">
            <span className="inline-block">{item.name}</span>
          </p>
          <p className="text-start text-2xl font-semibold text-black">
            {isLoading ? (
              <PHXSkeleton size="medium" type="only-header" className="w-8" />
            ) : (
              item.count
            )}
          </p>
        </button>
      ))}
    </div>
  );
}
