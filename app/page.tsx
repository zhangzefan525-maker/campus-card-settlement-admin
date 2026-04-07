"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Play,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

function StatCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#eef0f3] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] ${className ?? ""}`}
    >
      <p className="text-sm font-medium text-[#6b7280]">{title}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

type RowStatus = "pending" | "ok" | "mismatch" | "refunded";

/** 与筛选下拉里「食堂类 / 商超零售 / 饮品连锁」对应 */
type MerchantCategory = "canteen" | "retail" | "coffee";

type TableRow = {
  id: string;
  time: string;
  /** 对账业务日 YYYY-MM-DD */
  tradeDate: string;
  category: MerchantCategory;
  merchant: string;
  systemAmount: string;
  posAmount: string;
  status: RowStatus;
};

const ROW_TEMPLATE: Omit<TableRow, "status">[] = [
  {
    id: "ORD-202604031048291",
    time: "2026-04-03 09:12:08",
    tradeDate: "2026-04-03",
    category: "canteen",
    merchant: "天津大学第一食堂",
    systemAmount: "¥42.00",
    posAmount: "¥42.00",
  },
  {
    id: "ORD-202604031152003",
    time: "2026-04-03 10:33:41",
    tradeDate: "2026-04-03",
    category: "retail",
    merchant: "教材科书店",
    systemAmount: "¥186.50",
    posAmount: "¥186.50",
  },
  {
    id: "ORD-202604031318756",
    time: "2026-04-03 11:47:22",
    tradeDate: "2026-04-03",
    category: "coffee",
    merchant: "校内瑞幸咖啡（北洋园店）",
    systemAmount: "¥19.90",
    posAmount: "¥19.90",
  },
  {
    id: "ORD-202604031405612",
    time: "2026-04-03 13:05:09",
    tradeDate: "2026-04-03",
    category: "retail",
    merchant: "北洋园校区教育超市",
    systemAmount: "¥23.80",
    posAmount: "¥23.80",
  },
  {
    id: "ORD-202604031526884",
    time: "2026-04-03 15:26:33",
    tradeDate: "2026-04-03",
    category: "canteen",
    merchant: "学五食堂·川味风味窗口",
    systemAmount: "¥128.50",
    posAmount: "¥138.50",
  },
  {
    id: "ORD-202604021015886",
    time: "2026-04-02 10:15:28",
    tradeDate: "2026-04-02",
    category: "canteen",
    merchant: "学一食堂二层大伙窗口",
    systemAmount: "¥13.50",
    posAmount: "¥13.50",
  },
  {
    id: "ORD-202604021842903",
    time: "2026-04-02 18:42:03",
    tradeDate: "2026-04-02",
    category: "retail",
    merchant: "北洋园菜鸟驿站便利店",
    systemAmount: "¥8.00",
    posAmount: "¥8.00",
  },
  {
    id: "ORD-202604021456120",
    time: "2026-04-02 14:56:12",
    tradeDate: "2026-04-02",
    category: "coffee",
    merchant: "图书馆咖啡厅",
    systemAmount: "¥26.00",
    posAmount: "¥26.00",
  },
  {
    id: "ORD-202604011105330",
    time: "2026-04-01 11:05:33",
    tradeDate: "2026-04-01",
    category: "canteen",
    merchant: "第二食堂饺子园",
    systemAmount: "¥18.00",
    posAmount: "¥18.00",
  },
  {
    id: "ORD-202604011638045",
    time: "2026-04-01 16:38:45",
    tradeDate: "2026-04-01",
    category: "retail",
    merchant: "天南大联合书店（卫津路店）",
    systemAmount: "¥56.00",
    posAmount: "¥56.00",
  },
];

const MISMATCH_ROW_ID = "ORD-202604031526884";
/** POS 实收与系统差额，用于退款确认文案 */
const REFUND_DIFF_DISPLAY = "¥10.00";

function initialRows(): TableRow[] {
  return ROW_TEMPLATE.map((r) => ({ ...r, status: "pending" }));
}

function resolveAfterAutoReconcile(r: TableRow): TableRow {
  if (r.status !== "pending") return r;
  return {
    ...r,
    status: r.id === MISMATCH_ROW_ID ? "mismatch" : "ok",
  };
}

const selectBaseClass =
  "h-10 min-w-[200px] cursor-pointer appearance-none rounded-lg border border-[#e5e7eb] bg-white pl-3 pr-9 text-sm text-[#111827] shadow-sm outline-none transition-[border-color,box-shadow] hover:border-[#d1d5db] focus:border-[#3b5bdb]/45 focus:ring-2 focus:ring-[#3b5bdb]/18 disabled:cursor-not-allowed disabled:bg-[#f9fafb] disabled:text-[#9ca3af]";

export default function HomePage() {
  const [rows, setRows] = useState<TableRow[]>(initialRows);
  const [selectedCycle, setSelectedCycle] = useState("2026-04-03");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchText, setSearchText] = useState("");
  const [reconciling, setReconciling] = useState(false);
  const [autoReconcileDone, setAutoReconcileDone] = useState<Record<string, boolean>>({});
  const [toastOpen, setToastOpen] = useState(false);
  const [toastText, setToastText] = useState("");
  const [refundDialogRowId, setRefundDialogRowId] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      if (r.tradeDate !== selectedCycle) return false;
      if (selectedCategory !== "all" && r.category !== selectedCategory) return false;

      if (searchText.trim()) {
        const searchLower = searchText.toLowerCase().trim();
        if (
          !r.id.toLowerCase().includes(searchLower) &&
          !r.merchant.toLowerCase().includes(searchLower)
        )
          return false;
      }
      return true;
    });
  }, [rows, selectedCycle, selectedCategory, searchText]);

  const runAutoReconcile = useCallback(() => {
    if (reconciling) return;
    if (autoReconcileDone[selectedCycle]) {
      setToastText("本轮已完成自动对账");
      setToastOpen(true);
      return;
    }

    const cycleAtClick = selectedCycle;
    setReconciling(true);

    window.setTimeout(() => {
      // 只更新当前选择对账周期内的"待对账"记录，避免演示时其它日期也提前变更
      setRows((prev) =>
        prev.map((r) => {
          if (r.status !== "pending") return r;
          if (r.tradeDate !== cycleAtClick) return r;
          return resolveAfterAutoReconcile(r);
        })
      );
      setReconciling(false);
      setAutoReconcileDone((prev) => ({ ...prev, [cycleAtClick]: true }));
      setToastText("自动对账完成：发现 1 笔异常账目，请人工复核");
      setToastOpen(true);
    }, 2000);
  }, [reconciling, autoReconcileDone, selectedCycle]);

  useEffect(() => {
    if (!toastOpen) return;
    const t = window.setTimeout(() => setToastOpen(false), 5200);
    return () => window.clearTimeout(t);
  }, [toastOpen]);

  useEffect(() => {
    if (!refundDialogRowId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRefundDialogRowId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [refundDialogRowId]);

  const confirmRefund = () => {
    if (!refundDialogRowId) return;
    setRows((prev) =>
      prev.map((r) =>
        r.id === refundDialogRowId && r.status === "mismatch"
          ? { ...r, status: "refunded" as const }
          : r
      )
    );
    setRefundDialogRowId(null);
  };

  return (
    <div className="relative flex min-h-screen bg-[#f4f5f7]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header searchValue={searchText} onSearchChange={setSearchText} />
        <main className="flex-1 overflow-auto p-6 lg:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            商户自动对账看板
          </h1>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard title="今日总交易笔数">
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-[#111827]">
                12,847
              </p>
            </StatCard>
            <StatCard title="已平账总金额">
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-emerald-600">
                ¥2,847,392
              </p>
            </StatCard>
            <StatCard title="异常单边账预警" className="sm:col-span-2 lg:col-span-1">
              <p className="flex items-center gap-2 text-2xl font-semibold tabular-nums tracking-tight text-red-600">
                <AlertTriangle
                  className="h-7 w-7 shrink-0 text-red-500"
                  strokeWidth={1.75}
                  aria-hidden
                />
                47
              </p>
            </StatCard>
          </div>

          <section
            className="mt-8 overflow-hidden rounded-xl border border-[#eef0f3] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)]"
            aria-labelledby="reconcile-table-heading"
          >
            <h2 id="reconcile-table-heading" className="sr-only">
              对账操作与明细
            </h2>

            <div className="flex flex-col gap-4 border-b border-[#eef0f3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <label className="relative inline-block">
                  <span className="sr-only">选择对账周期</span>
                  <select
                    className={selectBaseClass}
                    value={selectedCycle}
                    onChange={(e) => setSelectedCycle(e.target.value)}
                    disabled={reconciling}
                  >
                    <option value="2026-04-03">选择对账周期（2026-04-03）</option>
                    <option value="2026-04-02">2026-04-02</option>
                    <option value="2026-04-01">2026-04-01</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
                    strokeWidth={2}
                    aria-hidden
                  />
                </label>
                <label className="relative inline-block">
                  <span className="sr-only">选择商户范围</span>
                  <select
                    className={selectBaseClass}
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    disabled={reconciling}
                  >
                    <option value="all">全部商户</option>
                    <option value="canteen">食堂类</option>
                    <option value="retail">商超零售</option>
                    <option value="coffee">饮品连锁</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
                    strokeWidth={2}
                    aria-hidden
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={runAutoReconcile}
                disabled={reconciling}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#3b5bdb] px-5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(59,91,219,0.35)] transition-[background-color,box-shadow,opacity] hover:bg-[#2f4bc4] focus:outline-none focus:ring-2 focus:ring-[#3b5bdb]/35 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-85"
              >
                {reconciling ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" strokeWidth={2.25} />
                    <span>正在与网关比对数据...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 shrink-0" strokeWidth={2.25} />
                    <span>一键执行自动对账</span>
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#eef0f3] bg-[#fafbfc]">
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      交易流水号
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      交易时间
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      收款商户
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      系统记录金额
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      POS端实收金额
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      对账状态
                    </th>
                    <th
                      scope="col"
                      className="whitespace-nowrap px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wide text-[#6b7280]"
                    >
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[#374151]">
                  {filteredRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-14 text-center text-sm text-[#6b7280]"
                      >
                        当前筛选条件下暂无交易明细，请调整对账周期或商户范围
                      </td>
                    </tr>
                  )}
                  {filteredRows.map((row) => {
                    const rowHighlight =
                      row.status === "mismatch"
                        ? "bg-red-50/45"
                        : row.status === "refunded"
                          ? "bg-blue-50/35"
                          : "hover:bg-[#fafbfc]";

                    return (
                      <tr
                        key={row.id}
                        className={`border-b border-[#f0f2f5] transition-colors last:border-b-0 ${rowHighlight}`}
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-[13px] font-medium text-[#111827]">
                          {row.id}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 tabular-nums text-[#4b5563]">
                          {row.time}
                        </td>
                        <td className="max-w-[220px] truncate px-5 py-4 font-medium text-[#374151]">
                          {row.merchant}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-[#111827]">
                          {row.systemAmount}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-[#111827]">
                          {row.posAmount}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          {row.status === "pending" && (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f3f4f6] px-2.5 py-1 text-xs font-semibold text-[#6b7280]">
                              待对账
                            </span>
                          )}
                          {row.status === "ok" && (
                            <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                              已平账
                            </span>
                          )}
                          {row.status === "mismatch" && (
                            <span className="inline-flex items-center rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800">
                              异常：金额不符
                            </span>
                          )}
                          {row.status === "refunded" && (
                            <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                              已退款平账
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-center align-middle">
                          {row.status === "mismatch" ? (
                            <button
                              type="button"
                              onClick={() => setRefundDialogRowId(row.id)}
                              className="text-sm font-semibold text-[#2563eb] underline-offset-2 hover:text-[#1d4ed8] hover:underline"
                            >
                              人工介入/退款
                            </button>
                          ) : row.status === "pending" || row.status === "refunded" ? (
                            <span className="inline-block min-h-[1.25rem]" aria-hidden />
                          ) : (
                            <span className="text-[#d1d5db]" aria-hidden>
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Toast */}
      <div
        className={`fixed right-6 top-6 z-[200] flex max-w-md transition-all duration-300 ease-out ${
          toastOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
        aria-live="polite"
        role="status"
      >
        <div className="flex w-full items-start gap-3 rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.35)]">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500"
            strokeWidth={2}
            aria-hidden
          />
          <p className="flex-1 text-sm font-medium leading-snug text-[#374151]">{toastText}</p>
          <button
            type="button"
            onClick={() => setToastOpen(false)}
            className="-mr-1 rounded-md p-1 text-[#9ca3af] transition-colors hover:bg-[#f3f4f6] hover:text-[#4b5563]"
            aria-label="关闭提示"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Refund dialog */}
      {refundDialogRowId && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0f172a]/45 p-4 backdrop-blur-[2px]"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setRefundDialogRowId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="refund-dialog-title"
            className="w-full max-w-md rounded-2xl border border-[#e8eaed] bg-white p-6 shadow-[0_24px_80px_-20px_rgba(15,23,42,0.45)]"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <h3 id="refund-dialog-title" className="text-base font-semibold text-[#111827]">
              差错退款确认
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
              确认将该笔差错账目（{REFUND_DIFF_DISPLAY}）原路退回至学生账户吗？
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRefundDialogRowId(null)}
                className="h-10 rounded-lg border border-[#e5e7eb] bg-white px-4 text-sm font-medium text-[#374151] transition-colors hover:bg-[#f9fafb]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmRefund}
                className="h-10 rounded-lg bg-[#3b5bdb] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2f4bc4]"
              >
                确认退款
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}