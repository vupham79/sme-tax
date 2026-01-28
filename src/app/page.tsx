"use client";

import { SummaryCard } from "@/components/dashboard/SummaryCard";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, TrendingDown, Users, Calculator } from "lucide-react";
import { CostBreakdownChart } from "@/components/dashboard/CostBreakdownChart";
import Link from "next/link";
import { useBusinessMetrics } from "@/hooks/use-business-metrics";

export default function DashboardPage() {
  const { totals, employeeCount, formatCurrency } = useBusinessMetrics();

  const chartData = [
    { name: "Lương & BH", total: totals.salaryCostYearly },
    { name: "Thuê VP", total: totals.annualRent },
    { name: "Thuế TNDN", total: totals.citTaxYearly },
    { name: "Thuế Thuê TS", total: totals.rentalTaxYearly },
    { name: "Khác", total: totals.otherExpensesYearly },
  ];

  return (
    <div className="relative min-h-screen">
      {/* Background Decor handled in layout.tsx */}

      <div className="flex flex-col gap-6 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-gradient">Tổng Quan (2026)</h1>
            <p className="text-muted-foreground mt-1">Tình hình tài chính và nhân sự của doanh nghiệp (Dự toán).</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="glass-panel border-white/40 hover:bg-white/40">Xuất Báo Cáo</Button>
            <Button className="bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-90 transition-opacity shadow-lg shadow-violet-500/30 border-0">Thêm Giao Dịch</Button>
          </div>
        </div>

        {/* Hero Section with 3D Icons */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 relative">
          {/* Absolute 3D Floating Icon decoration - Rocket Top Right */}
          <div className="absolute -top-16 -right-4 w-32 h-32 md:w-40 md:h-40 z-20 pointer-events-none animate-float hidden lg:block opacity-90 filter drop-shadow-xl">
            <img src="/assets/icon_rocket_3d.png" alt="Rocket 3D" className="w-full h-full object-contain" />
          </div>

          {/* Absolute 3D Floating Icon decoration - Coin Top Left */}
          <div className="absolute -top-10 -left-6 w-24 h-24 z-20 pointer-events-none animate-float-delayed hidden lg:block opacity-80 filter drop-shadow-lg">
            <img src="/assets/icon_coin_3d.png" alt="Coin 3D" className="w-full h-full object-contain" />
          </div>

          <SummaryCard
            title="Doanh Thu (Tháng)"
            value={formatCurrency(totals.revenueMonthly)}
            description="Dự kiến trung bình tháng"
            icon={DollarSign}
            trend="neutral"
            trendValue="-"
            className="glass-panel bg-white/60 dark:bg-black/40 relative overflow-visible"
          />
          <SummaryCard
            title="Tổng Chi Phí (Năm)"
            value={formatCurrency(totals.totalRealExpensesYearly)}
            description="Bao gồm Lương, Thuê, Khác"
            icon={TrendingDown}
            trend="down"
            className="glass-panel bg-white/60 dark:bg-black/40"
          />
          <SummaryCard
            title="Lợi Nhuận Ròng (Năm)"
            value={formatCurrency(totals.netProfitYearly)}
            description="Sau thuế TNDN"
            icon={TrendingUp}
            trend="up"
            className="glass-panel bg-white/60 dark:bg-black/40"
          />
          <SummaryCard
            title="Thu Nhập Chủ DN (Năm)"
            value={formatCurrency(totals.totalFamilyIncomeYearly)}
            description="Lợi nhuận + Lương gia đình"
            icon={Users}
            trend="up"
            className="glass-panel bg-gradient-to-br from-green-50 to-emerald-100 border-emerald-200 dark:from-emerald-900/30 dark:to-emerald-900/10"
          />
        </div>

        <div className="relative">
          {/* Floating Shield Icon */}
          <div className="absolute -bottom-10 -left-10 w-32 h-32 z-0 pointer-events-none opacity-40 animate-float hidden lg:block">
            <img src="/assets/icon_shield_3d.png" alt="Shield 3D" className="w-full h-full object-contain" />
          </div>

          {/* Floating Calculator Icon */}
          <div className="absolute -top-10 right-1/4 w-24 h-24 z-20 pointer-events-none opacity-60 animate-bounce-slow hidden lg:block">
            <img src="/assets/icon_calculator_3d.png" alt="Calculator 3D" className="w-full h-full object-contain rotate-12" />
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 relative z-10">
            <div className="col-span-4 rounded-xl border bg-card/50 backdrop-blur-sm text-card-foreground shadow-sm p-6 glass-panel">
              <div className="flex flex-col space-y-1.5 pb-4">
                <h3 className="font-semibold leading-none tracking-tight">Biểu Đồ Tài Chính (Năm)</h3>
                <p className="text-sm text-muted-foreground">Phân bổ chi phí dự toán năm 2026.</p>
              </div>
              <div className="h-[350px] w-full">
                <CostBreakdownChart data={chartData} />
              </div>
            </div>
            <div className="col-span-3 rounded-xl border bg-card/50 backdrop-blur-sm text-card-foreground shadow-sm p-6 glass-panel">
              <div className="flex flex-col space-y-1.5 pb-4">
                <h3 className="font-semibold leading-none tracking-tight">Thao Tác Nhanh</h3>
              </div>
              <div className="flex flex-col gap-3">
                <Link href="/projection">
                  <Button variant="outline" className="w-full justify-start h-auto py-4 glass-panel hover:bg-white/50 border-white/30 transition-all font-medium text-lg group">
                    <div className="bg-violet-100 p-2 rounded-full mr-3 group-hover:bg-violet-200 transition-colors">
                      <TrendingUp className="h-5 w-5 text-violet-600" />
                    </div>
                    Dự Toán & Cấu Hình
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
