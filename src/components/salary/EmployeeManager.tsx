"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { calculateEmployeeSalary } from "@/lib/calculators/salary";
import { Employee } from "@/types";
import { Plus, Trash2, User, HelpCircle, RefreshCw, Eraser, Copy, Pencil, X, Save } from "lucide-react";
import { REGIONAL_MINIMUM_WAGE_2026 } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface EmployeeManagerProps {
    employees: Employee[];
    setEmployees: (employees: Employee[]) => void;
}

export function EmployeeManager({ employees, setEmployees }: EmployeeManagerProps) {
    const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({
        name: "",
        baseSalary: 10_000_000,
        insuranceSalary: 0,
        dependents: 0,
        region: "I",
        isDirector: false
    });
    const [editingId, setEditingId] = useState<string | null>(null);

    const salaryData = useMemo(() => {
        return employees.map(emp => {
            const result = calculateEmployeeSalary(emp);
            return { ...emp, ...result };
        });
    }, [employees]);

    // Totals
    const totalCost = salaryData.reduce((acc, curr) => acc + curr.totalCost, 0);
    const totalDeductible = salaryData.reduce((acc, curr) => acc + (curr.deductibleCost || curr.totalCost), 0);
    const nonDeductible = totalCost - totalDeductible;

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

    const addEmployee = () => {
        if (!newEmployee.name) return;
        const region = (newEmployee.region as any) || "I";
        const baseSal = Number(newEmployee.baseSalary) || 0;
        const insSal = newEmployee.insuranceSalary !== undefined ? Number(newEmployee.insuranceSalary) : 0;

        const emp: Employee = {
            id: Math.random().toString(36).substr(2, 9),
            name: newEmployee.name,
            role: newEmployee.isDirector ? "Giám đốc" : "Nhân viên",
            baseSalary: baseSal,
            insuranceSalary: insSal,
            salaryType: "gross",
            dependents: Number(newEmployee.dependents) || 0,
            isDirector: newEmployee.isDirector || false,
            region: region,
            isInsuranceExempt: false,
            isFamily: newEmployee.isFamily || false,
            isInsuranceCompanyPaid: newEmployee.isInsuranceCompanyPaid || false
        };
        setEmployees([...employees, emp]);
        resetForm();
    };

    const updateEmployee = () => {
        if (!editingId || !newEmployee.name) return;

        setEmployees(employees.map(emp => {
            if (emp.id === editingId) {
                const region = (newEmployee.region as any) || "I";
                const baseSal = Number(newEmployee.baseSalary) || 0;
                const insSal = newEmployee.insuranceSalary !== undefined ? Number(newEmployee.insuranceSalary) : 0;

                return {
                    ...emp,
                    name: newEmployee.name || "",
                    role: newEmployee.isDirector ? "Giám đốc" : "Nhân viên",
                    baseSalary: baseSal,
                    insuranceSalary: insSal,
                    dependents: Number(newEmployee.dependents) || 0,
                    isDirector: newEmployee.isDirector || false,
                    region: region,
                    isFamily: newEmployee.isFamily || false,
                    isInsuranceCompanyPaid: newEmployee.isInsuranceCompanyPaid || false
                };
            }
            return emp;
        }));

        setEditingId(null);
        resetForm();
    };

    const editEmployee = (emp: Employee) => {
        setNewEmployee({
            name: emp.name,
            baseSalary: emp.baseSalary,
            insuranceSalary: emp.insuranceSalary,
            dependents: emp.dependents,
            region: emp.region,
            isDirector: emp.isDirector,
            isFamily: emp.isFamily || false,
            isInsuranceCompanyPaid: emp.isInsuranceCompanyPaid || false
        });
        setEditingId(emp.id);
    };

    const cancelEdit = () => {
        setEditingId(null);
        resetForm();
    };

    const resetForm = () => {
        setNewEmployee({
            name: "",
            baseSalary: 10_000_000,
            insuranceSalary: 0,
            dependents: 0,
            region: "I",
            isDirector: false,
            isFamily: false,
            isInsuranceCompanyPaid: false
        });
    };

    const removeEmployee = (id: string) => {
        setEmployees(employees.filter(e => e.id !== id));
    };

    const resetData = () => {
        if (confirm("Bạn có chắc chắn muốn xóa toàn bộ dữ liệu nhân viên?")) {
            setEmployees([]);
        }
    }

    const setMinWage = () => {
        const region = (newEmployee.region as 'I' | 'II' | 'III' | 'IV') || 'I';
        const minWage = REGIONAL_MINIMUM_WAGE_2026[region];
        setNewEmployee({ ...newEmployee, insuranceSalary: minWage });
    };

    const setEqualGross = () => {
        setNewEmployee({ ...newEmployee, insuranceSalary: newEmployee.baseSalary });
    }

    // When "Is Director" is checked, we might want to default Base Salary to 0?
    // User said: "if director, no salary".
    const toggleDirector = (checked: boolean) => {
        if (checked) {
            setNewEmployee({ ...newEmployee, isDirector: true, baseSalary: 0, isFamily: false });
        } else {
            setNewEmployee({ ...newEmployee, isDirector: false, baseSalary: 10_000_000 });
        }
    }

    const toggleFamily = (checked: boolean) => {
        if (checked) {
            setNewEmployee({ ...newEmployee, isFamily: true, isDirector: false, isInsuranceCompanyPaid: false });
        } else {
            setNewEmployee({ ...newEmployee, isFamily: false });
        }
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Input Form */}
                <Card className="lg:col-span-1 h-fit shadow-md border-border/60">
                    <CardHeader>
                        <CardTitle>{editingId ? "Cập nhật Nhân sự" : "Thêm Nhân Sự"}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Họ và tên</Label>
                            <Input
                                value={newEmployee.name}
                                onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                                placeholder="Nguyễn Văn A"
                                className="bg-background"
                            />
                        </div>

                        {!newEmployee.isFamily && (
                            <div className="flex items-center space-x-2 border p-3 rounded-md bg-muted/20">
                                <input
                                    type="checkbox"
                                    id="isDirector"
                                    checked={newEmployee.isDirector}
                                    onChange={(e) => toggleDirector(e.target.checked)}
                                    className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                                />
                                <div className="flex-1">
                                    <Label htmlFor="isDirector" className="font-medium cursor-pointer">Là Giám đốc / Chủ DN</Label>
                                    <p className="text-[10px] text-muted-foreground">Chỉ đóng BHXH, không nhận lương (thường gặp).</p>

                                    {newEmployee.isDirector && (
                                        <div className="mt-2 flex items-center gap-2 border-t pt-2 border-gray-200">
                                            <input
                                                type="checkbox"
                                                id="isInsuranceCompanyPaid"
                                                checked={newEmployee.isInsuranceCompanyPaid || false}
                                                onChange={(e) => setNewEmployee({ ...newEmployee, isInsuranceCompanyPaid: e.target.checked })}
                                                className="h-3 w-3 rounded border-input text-orange-600 focus:ring-orange-600"
                                            />
                                            <Label htmlFor="isInsuranceCompanyPaid" className="text-xs font-normal cursor-pointer text-orange-800">
                                                Cty chịu phí BHXH (NV)? (Trừ vào Lợi nhuận)
                                            </Label>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {!newEmployee.isDirector && (
                            <div className="flex items-center space-x-2 border p-3 rounded-md bg-blue-50/50 border-blue-100">
                                <input
                                    type="checkbox"
                                    id="isFamily"
                                    checked={newEmployee.isFamily || false}
                                    onChange={(e) => toggleFamily(e.target.checked)}
                                    className="h-4 w-4 rounded border-input text-blue-600 focus:ring-blue-600"
                                />
                                <div className="flex-1">
                                    <Label htmlFor="isFamily" className="font-medium cursor-pointer text-blue-900">Là Người thân / Gia đình</Label>
                                    <p className="text-[10px] text-blue-700">Lương thực nhận sẽ được tính vào thu nhập thực tế của chủ DN.</p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-2 border-l-2 pl-3 border-blue-500/20">
                            <Label>Lương thực nhận (Gross)</Label>
                            <CurrencyInput
                                value={newEmployee.baseSalary || 0}
                                onChange={(value) => setNewEmployee({ ...newEmployee, baseSalary: value })}
                                className="bg-background"
                            />
                            {newEmployee.isDirector && <p className="text-[10px] text-blue-600">Giám đốc không nhận lương (để 0).</p>}
                        </div>

                        <div className="space-y-2 border-l-2 pl-3 border-green-500/20">
                            <div className="flex flex-col gap-1">
                                <Label>Lương đóng BHXH</Label>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" className="h-6 text-[10px] px-2" onClick={setMinWage}>
                                        <RefreshCw className="w-3 h-3 mr-1" /> Tối thiểu vùng
                                    </Button>
                                    <Button variant="outline" size="sm" className="h-6 text-[10px] px-2" onClick={setEqualGross}>
                                        <Copy className="w-3 h-3 mr-1" /> Bằng lương Gross
                                    </Button>
                                </div>
                            </div>
                            <CurrencyInput
                                value={newEmployee.insuranceSalary || 0}
                                onChange={(value) => setNewEmployee({ ...newEmployee, insuranceSalary: value })}
                                placeholder="0 = Không đóng BHXH"
                                className="bg-background"
                            />
                            <p className="text-[10px] text-muted-foreground">Nhập 0 nếu là HĐ Dịch vụ (Không BHXH).</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Phụ thuộc</Label>
                                <Input
                                    type="number"
                                    value={newEmployee.dependents}
                                    onChange={(e) => setNewEmployee({ ...newEmployee, dependents: Number(e.target.value) })}
                                    className="bg-background"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Vùng</Label>
                                <select
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    value={newEmployee.region}
                                    onChange={(e) => setNewEmployee({ ...newEmployee, region: e.target.value as any })}
                                >
                                    <option value="I">Vùng I</option>
                                    <option value="II">Vùng II</option>
                                    <option value="III">Vùng III</option>
                                    <option value="IV">Vùng IV</option>
                                </select>
                            </div>
                        </div>

                        {editingId ? (
                            <div className="flex gap-2">
                                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={updateEmployee}>
                                    <Save className="mr-2 h-4 w-4" /> Lưu thay đổi
                                </Button>
                                <Button variant="outline" className="flex-1" onClick={cancelEdit}>
                                    <X className="mr-2 h-4 w-4" /> Hủy
                                </Button>
                            </div>
                        ) : (
                            <Button className="w-full" onClick={addEmployee}>
                                <Plus className="mr-2 h-4 w-4" /> Thêm nhân sự
                            </Button>
                        )}
                    </CardContent>
                </Card>

                {/* List */}
                <Card className="lg:col-span-2 shadow-md border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Danh Sách Nhân Sự</CardTitle>
                        {employees.length > 0 && (
                            <Button variant="ghost" size="sm" onClick={resetData} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                <Eraser className="w-4 h-4 mr-1" /> Xóa hết
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <div className="relative w-full overflow-auto">
                                <table className="w-full caption-bottom text-sm text-left">
                                    <thead className="[&_tr]:border-b bg-muted/40">
                                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground">Nhân viên</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right">Lương Gross</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right w-[110px]">BHXH (NV)</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right w-[100px]">Thuế TNCN</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right">Thực nhận</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right w-[110px]">BHXH (DN)</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right">Tổng CP</th>
                                            <th className="h-10 px-4 align-middle font-medium text-muted-foreground w-[50px]"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="[&_tr:last-child]:border-0">
                                        {salaryData.map((item) => (
                                            <tr key={item.id} className={cn("border-b transition-colors hover:bg-muted/50", item.isFamily && "bg-blue-50/40 hover:bg-blue-100/40")}>
                                                <td className="p-4 align-middle font-medium">
                                                    <div className="flex items-center gap-2">
                                                        <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-white shrink-0",
                                                            item.isFamily ? "bg-indigo-500" : (item.isDirector ? "bg-purple-600" : "bg-blue-600")
                                                        )}>
                                                            <User className="h-4 w-4" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <div className="flex items-center gap-2">
                                                                <span>{item.name}</span>
                                                                {item.isFamily && <span className="text-[10px] text-indigo-600 font-bold bg-indigo-100 px-1.5 py-0.5 rounded border border-indigo-200">Người nhà</span>}
                                                            </div>
                                                            <span className="text-[10px] text-muted-foreground uppercase">{item.role}</span>
                                                            {!item.insuranceSalary && <span className="text-[10px] text-orange-500 font-bold">Không BHXH</span>}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 align-middle text-right">{formatCurrency(item.grossSalary)}</td>
                                                <td className="p-4 align-middle text-right text-red-600">
                                                    <div className="flex flex-col">
                                                        <span>-{formatCurrency(item.insurance.employee.total)}</span>
                                                        <span className="text-[10px] text-muted-foreground">Lương BH: {formatCurrency(item.insuranceSalary || 0)}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 align-middle text-right text-red-600">-{formatCurrency(item.pit)}</td>
                                                <td className="p-4 align-middle text-right font-bold text-green-600">
                                                    <div className="flex flex-col">
                                                        <span>{formatCurrency(item.netSalary)}</span>
                                                        {item.netSalary < 0 && <span className="text-[9px] text-red-500">(Nợ công ty)</span>}
                                                    </div>
                                                </td>
                                                <td className="p-4 align-middle text-right text-blue-600 font-medium">
                                                    <div className="flex flex-col">
                                                        <span>{formatCurrency(item.insurance.employer.total)}</span>
                                                        <span className="text-[10px] text-muted-foreground">21.5% lương BH</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 align-middle text-right font-bold">
                                                    <div className="flex flex-col">
                                                        <span>{formatCurrency(item.totalCost)}</span>
                                                        {item.isDirector && (
                                                            <span className="text-[10px] text-orange-600" title="Chi phí không được trừ thuế TNDN">⚠️ Chi phí bị loại</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-4 align-middle">
                                                    <div className="flex gap-1 justify-end">
                                                        <Button variant="ghost" size="sm" onClick={() => editEmployee(item)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => removeEmployee(item.id)}>
                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {salaryData.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="p-8 text-center text-muted-foreground">Chưa có nhân viên nào. Hãy thêm mới bên trái.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
