"use client";

import {
  LayoutDashboard,
  Users,
  Store,
  FileSpreadsheet,
} from "lucide-react";

const menuItems = [
  { id: "overview", label: "数据概览", icon: LayoutDashboard },
  { id: "users", label: "用户管理", icon: Users },
  { id: "merchants", label: "商户管理", icon: Store },
  { id: "reconcile", label: "财务对账中心", icon: FileSpreadsheet },
] as const;

export function Sidebar() {
  const activeId = "reconcile";

  return (
    <aside className="flex w-[240px] shrink-0 flex-col bg-[#1a1d24] text-white">
      <div className="flex h-14 items-center border-b border-white/10 px-5">
        <span className="text-sm font-semibold tracking-tight text-white/95">
          校园卡财务后台
        </span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {menuItems.map(({ id, label, icon: Icon }) => {
          const active = id === activeId;
          return (
            <button
              key={id}
              type="button"
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                active
                  ? "bg-white/12 text-white shadow-sm"
                  : "text-white/60 hover:bg-[#252830] hover:text-white/90"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" strokeWidth={1.75} />
              {label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
