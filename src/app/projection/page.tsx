"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Info, Home, Users, ArrowRight, DollarSign, Calculator, MessageSquare, Sparkles } from "lucide-react";
import { EmployeeManager } from "@/components/salary/EmployeeManager";
import { CurrencyInput } from "@/components/ui/currency-input";
import { useBusinessMetrics } from "@/hooks/use-business-metrics";
import { TAX_CONFIG_2026 } from "@/lib/constants";

export default function ProjectionPage() {
    const {
        // State & Setters
        employees, setEmployees,
        revenueMonthly, setRevenueMonthly,
        rent, setRent,
        otherExpensesMonthly, setOtherExpensesMonthly,
        isHomeOffice, setIsHomeOffice,

        // Calculations
        totals,
        salaryCalculations,
        formatCurrency
    } = useBusinessMetrics();

    const router = useRouter();

    const handleOptimize = async () => {
        // Save current context to local storage for the advisor to pick up
        const contextData = {
            employees,
            revenueMonthly,
            otherExpensesMonthly,
            rent,
            isHomeOffice,
            taxConfig: TAX_CONFIG_2026
        };
        localStorage.setItem('projection_context', JSON.stringify(contextData));
        router.push('/projection/advisor');
    };

    // Reset to defaults
    const resetToDefaults = () => {
        if (confirm("Đặt lại toàn bộ dữ liệu dự toán về mặc định?")) {
            setRevenueMonthly(200_000_000);
            setRent(10_000_000);
            setOtherExpensesMonthly(20_000_000);
            setIsHomeOffice(false);
        }
    }

    return (
        <div className="flex flex-col gap-8 relative">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                <div className="absolute top-[50%] left-[-10%] w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            </div>

            <div className="flex items-center justify-between relative z-10">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-gradient">Tối Ưu Thuế & Lợi Nhuận</h1>
                    <p className="text-muted-foreground">Mô hình hóa chi phí và tối đa hóa thu nhập chủ doanh nghiệp (Family Business).</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={resetToDefaults} className="glass-panel border-white/40 hover:bg-white/40">Đặt lại Kịch bản</Button>
                </div>
            </div>

            {/* SECTION 1: PERSONNEL MANAGEMENT */}
            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2 pb-2 border-b border-violet-100">
                    <Users className="h-5 w-5 text-violet-600" />
                    <h2 className="text-xl font-semibold text-violet-900">1. Quản Lý Nhân Sự & Gia Đình</h2>
                </div>
                <EmployeeManager employees={employees} setEmployees={setEmployees} />
            </div>

            {/* SECTION 2: INPUTS */}
            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2 pb-2 border-b border-violet-100">
                    <DollarSign className="h-5 w-5 text-violet-600" />
                    <h2 className="text-xl font-semibold text-violet-900">2. Doanh Thu & Chi Phí Vận Hành</h2>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-1 flex flex-col gap-6">
                        <Card className="glass-panel border-white/40 bg-white/60">
                            <CardHeader><CardTitle>Đầu Vào (Tháng)</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Doanh thu dự kiến</Label>
                                    <CurrencyInput value={revenueMonthly} onChange={setRevenueMonthly} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Chi phí khác (Marketing, Điện, Nước...)</Label>
                                    <CurrencyInput value={otherExpensesMonthly} onChange={setOtherExpensesMonthly} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-panel border-white/40 bg-white/60">
                            <CardHeader><CardTitle>Chi Phí Văn Phòng</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Tiền thuê văn phòng (Tháng)</Label>
                                    <CurrencyInput value={rent} onChange={setRent} />
                                </div>
                                <div className="flex items-center space-x-2 border p-3 rounded-md bg-orange-50/40 border-orange-100">
                                    <input type="checkbox" id="isHomeOffice" checked={isHomeOffice} onChange={(e) => setIsHomeOffice(e.target.checked)} className="h-4 w-4 rounded border-input text-orange-600 focus:ring-orange-600" />
                                    <div className="flex-1">
                                        <Label htmlFor="isHomeOffice" className="font-medium cursor-pointer text-orange-900">Là nhà riêng (Của chủ DN)</Label>
                                        <p className="text-[10px] text-orange-700">Tiền thuê được tính vào chi phí cty, nhưng là thu nhập cá nhân của bạn.</p>
                                    </div>
                                </div>

                            </CardContent>
                        </Card>
                    </div>

                    {/* SECTION 3: RESULTS */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* MAIN METRICS */}
                        <div className="grid gap-4 md:grid-cols-3">
                            <Card className="border-t-4 border-t-red-500 shadow-lg glass-panel bg-white/80">
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Thuế TNDN Phải Đóng</CardTitle></CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-red-600">{formatCurrency(totals.citTaxYearly)}</div>
                                    <div className="text-xs mt-1 text-muted-foreground">
                                        Năm ({formatCurrency(totals.citTaxYearly / 12)} / tháng)
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="border-t-4 border-t-blue-500 shadow-lg glass-panel bg-white/80">
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Lợi Nhuận Công Ty (Net)</CardTitle></CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-blue-600">{formatCurrency(totals.netProfitYearly)}</div>
                                    <div className="text-xs mt-1 text-muted-foreground">
                                        Năm ({formatCurrency(totals.netProfitYearly / 12)} / tháng)
                                    </div>
                                </CardContent>
                            </Card>
                            <Card className="border-t-4 border-t-green-600 bg-green-50/20 shadow-xl transform scale-105 border-2 border-green-100 glass-panel">
                                <CardHeader className="pb-2"><CardTitle className="text-sm font-bold text-green-900">TỔNG THU NHẬP CHỦ DN</CardTitle></CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-green-700">{formatCurrency(totals.totalFamilyIncomeYearly)}</div>
                                    <div className="text-sm mt-1 text-green-800 font-medium border-t border-green-200 pt-1">
                                        ≈ {formatCurrency(totals.totalFamilyIncomeYearly / 12)} / tháng
                                    </div>
                                    <div className="text-xs mt-1 text-green-700 opacity-80">
                                        (Lời Cty + Lương Người nhà + Tiền thuê nhà)
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* ANALYSIS */}
                        <Card className="glass-panel border-white/50 shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5 text-purple-600" /> Phân Tích & Cảnh Báo</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                {/* Rent Analysis */}
                                {totals.rentalTaxYearly > 0 ? (
                                    <div className="flex items-start gap-4 p-4 bg-amber-50/80 border border-amber-100 rounded-lg text-amber-900">
                                        <Home className="h-5 w-5 mt-1 text-amber-600" />
                                        <div>
                                            <h4 className="font-bold flex items-center gap-2">Thuê Nhà: {formatCurrency(totals.rentalTaxYearly)} tiền thuế/năm</h4>
                                            <p className="text-sm mt-1">
                                                Tiền thuê {'>'} 500tr/năm (Doanh thu tính thuế {'>'} 100tr).
                                                {isHomeOffice ?
                                                    " Bạn phải đóng thuế này (5% VAT + 5% TNCN), nhưng vẫn 'lời' hơn đóng thuế TNDN (15-20%) trên chi phí này." :
                                                    " Chủ nhà đóng thuế này (Bạn không lo)."
                                                }
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-4 p-4 bg-emerald-50/80 border border-emerald-100 rounded-lg text-emerald-900">
                                        <Home className="h-5 w-5 mt-1 text-emerald-600" />
                                        <div>
                                            <h4 className="font-bold">Thuê Nhà: Miễn Thuế</h4>
                                            <p className="text-sm mt-1">Doanh thu cho thuê dưới 100tr/năm (Tổng tiền thuê dưới 500tr/năm nếu người thuê nộp thay, hoặc tùy cách tính). Tối ưu hóa thu nhập!</p>
                                        </div>
                                    </div>
                                )}

                                {/* Family Income Breakdown */}
                                {((totals.totalFamilyIncomeYearly > totals.netProfitYearly) || isHomeOffice) && (
                                    <div className="flex items-start gap-4 p-4 bg-indigo-50/80 border border-indigo-100 rounded-lg text-indigo-900">
                                        <Users className="h-5 w-5 mt-1 text-indigo-600" />
                                        <div>
                                            <h4 className="font-bold">Dòng Tiền Gia Đình (Family Business)</h4>
                                            <ul className="list-disc list-inside text-sm mt-1 space-y-1">
                                                {(totals.totalFamilyIncomeYearly - totals.netProfitYearly - (isHomeOffice ? (totals.annualRent - totals.rentalTaxYearly) : 0) > 0) &&
                                                    <li>Lương người nhà (đã trừ BHXH/Thuế): <strong>{formatCurrency(totals.totalFamilyIncomeYearly - totals.netProfitYearly - (isHomeOffice ? (totals.annualRent - totals.rentalTaxYearly) : 0))}</strong>/năm.</li>
                                                }
                                                {isHomeOffice && (
                                                    <li>
                                                        Tiền thuê nhà về túi: <strong>{formatCurrency(totals.annualRent - totals.rentalTaxYearly)}</strong>
                                                        {totals.rentalTaxYearly > 0 ? " (Sau khi đóng thuế thuê tài sản)" : ""}
                                                    </li>
                                                )}
                                            </ul>
                                            <p className="text-xs mt-2 italic text-indigo-700">Đây là các khoản chi phí hợp lệ của công ty nhưng lại trở thành thu nhập hợp pháp của gia đình bạn.</p>
                                        </div>
                                    </div>
                                )}

                                {/* Personnel Cost Insight */}
                                <div className="flex items-start gap-4 p-4 bg-blue-50/80 border border-blue-100 rounded-lg text-blue-900">
                                    <Users className="h-5 w-5 mt-1 text-blue-600" />
                                    <div>
                                        <h4 className="font-bold">Chi Phí Nhân Sự</h4>
                                        <p className="text-sm">
                                            Tổng tiền lương chi trả: {formatCurrency(salaryCalculations.reduce((a, c) => a + c.grossSalary, 0) * 12)}/năm.
                                            <br />
                                            BHXH Doanh nghiệp đóng: {formatCurrency(salaryCalculations.reduce((a, c) => a + c.insurance.employer.total, 0) * 12)}/năm.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* SECTION 3: AI OPTIMIZATION */}
            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2 pb-2 border-b border-indigo-100">
                    <Sparkles className="h-5 w-5 text-indigo-600" />
                    <h2 className="text-xl font-semibold text-indigo-900">3. Phân Tích & Tối Ưu Chiến Lược (AI)</h2>
                </div>

                <Card className="border-indigo-100 shadow-md glass-panel">
                    <CardHeader className="bg-indigo-50/30">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-indigo-900">Trợ Lý Ảo Chuyên Gia Thuế (Gemini 2.5)</CardTitle>
                                <CardDescription>Chat với AI để phân tích và tối ưu hóa chi phí doanh nghiệp.</CardDescription>
                            </div>
                            <Button
                                onClick={handleOptimize}
                                className="bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-90 transition-opacity text-white border-0 shadow-md"
                            >
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Chat với Chuyên Gia
                            </Button>
                        </div>
                    </CardHeader>
                </Card>
            </div>
        </div >
    );
}
