import { useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Employee } from "@/types";
import { calculateEmployeeSalary } from "@/lib/calculators/salary";
import { calculateRentalTax, calculateCIT } from "@/lib/calculators/tax";

export function useBusinessMetrics() {
    // 1. Employee Data
    const [employees, setEmployees] = useLocalStorage<Employee[]>("bizcost_employees", []);

    // 2. Financial Scenarios (Revenue & Other Expenses)
    const [revenueMonthly, setRevenueMonthly] = useLocalStorage("bizcost_proj_revenue", 200_000_000);
    const [rent, setRent] = useLocalStorage("bizcost_proj_rent", 10_000_000);
    const [otherExpensesMonthly, setOtherExpensesMonthly] = useLocalStorage("bizcost_proj_expenses", 20_000_000);

    // Family / Home Office Logic
    const [isHomeOffice, setIsHomeOffice] = useLocalStorage("bizcost_proj_is_home_office", false);

    const calculations = useMemo(() => {
        // --- Employee Calculations ---
        const salaryCalculations = employees.map(emp => {
            const result = calculateEmployeeSalary(emp);
            return { ...emp, ...result };
        });

        const totalSalaryCostMonthly = salaryCalculations.reduce((acc, curr) => acc + curr.totalCost, 0);
        const totalSalaryDeductibleMonthly = salaryCalculations.reduce((acc, curr) => acc + (curr.deductibleCost || curr.totalCost), 0);

        // Family Net Salary (Monthly for consistency in some views, but mostly used Annual)
        const familyNetSalaryMonthly = salaryCalculations
            .filter(emp => emp.isFamily)
            .reduce((acc, curr) => acc + curr.netSalary, 0);

        // --- Annualizing ---
        const revenueYearly = revenueMonthly * 12;
        const salaryCostYearly = totalSalaryCostMonthly * 12;
        const otherExpensesYearly = otherExpensesMonthly * 12;
        const annualRent = rent * 12;
        const familyNetSalaryYearly = familyNetSalaryMonthly * 12;

        // --- Tax Calculations ---
        // 1. Rental Tax
        const rentalTax = calculateRentalTax(annualRent);

        // 2. CIT
        const deductibleSalaryYearly = totalSalaryDeductibleMonthly * 12;
        const totalDeductible = deductibleSalaryYearly + otherExpensesYearly + annualRent;
        const citResult = calculateCIT(revenueYearly, totalDeductible);

        // --- Profit & Income ---
        // Net Profit (Company) = Revenue - Real Expenses - CIT
        const totalRealExpensesYearly = salaryCostYearly + otherExpensesYearly + annualRent;
        const netProfitYearly = revenueYearly - totalRealExpensesYearly - citResult.taxAmount;

        // Total Family Income (Owner Pocket)
        // = Company Net Profit + Rent (if Home Office, net of tax) + Family Salaries (Net)
        let totalFamilyIncomeYearly = netProfitYearly + familyNetSalaryYearly;

        if (isHomeOffice) {
            const rentIncomeNet = annualRent - rentalTax.totalTax;
            totalFamilyIncomeYearly += rentIncomeNet;
        }

        // Monthly Averages for Dashboard
        const revenueMonthlyAvg = revenueMonthly;
        const costMonthlyAvg = totalRealExpensesYearly / 12;
        const netProfitMonthly = netProfitYearly / 12;
        const familyIncomeMonthly = totalFamilyIncomeYearly / 12;

        return {
            employeeCount: employees.length,
            salaryCalculations,
            totals: {
                revenueYearly,
                revenueMonthly: revenueMonthlyAvg,

                totalRealExpensesYearly,
                totalRealExpensesMonthly: costMonthlyAvg,

                netProfitYearly,
                netProfitMonthly,

                totalFamilyIncomeYearly,
                totalFamilyIncomeMonthly: familyIncomeMonthly,

                citTaxYearly: citResult.taxAmount,
                rentalTaxYearly: rentalTax.totalTax,

                // Components for Chart
                salaryCostYearly,
                annualRent,
                otherExpensesYearly
            }
        };
    }, [employees, revenueMonthly, rent, otherExpensesMonthly, isHomeOffice]);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

    return {
        // State & Setters
        employees, setEmployees,
        revenueMonthly, setRevenueMonthly,
        rent, setRent,
        otherExpensesMonthly, setOtherExpensesMonthly,
        isHomeOffice, setIsHomeOffice,

        // Calculations
        ...calculations,
        formatCurrency
    };
}
