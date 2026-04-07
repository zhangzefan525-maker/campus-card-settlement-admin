"use client";

import { Bell, Search } from "lucide-react";

export function Header({
  searchValue,
  onSearchChange
}: {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#e8eaed] bg-white px-6">
      <div className="relative max-w-xl flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]"
          strokeWidth={1.75}
        />
        <input
          type="search"
          placeholder="请输入订单号或商户名称搜索..."
          className="h-10 w-full rounded-lg border border-[#e8eaed] bg-[#f9fafb] pl-10 pr-4 text-sm text-[#1f2937] outline-none transition-[border-color,box-shadow] placeholder:text-[#9ca3af] focus:border-[#3b5bdb]/35 focus:bg-white focus:ring-2 focus:ring-[#3b5bdb]/15"
          aria-label="搜索订单或商户"
          value={searchValue || ""}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[#4b5563] transition-colors hover:bg-[#f3f4f6] hover:text-[#1f2937]"
          aria-label="通知"
        >
          <Bell className="h-5 w-5" strokeWidth={1.75} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#ef4444] ring-2 ring-white" />
        </button>
        <button
          type="button"
          className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#4f46e5] to-[#6366f1] text-xs font-semibold text-white shadow-sm ring-2 ring-white"
          aria-label="管理员"
        >
          管
        </button>
      </div>
    </header>
  );
}
