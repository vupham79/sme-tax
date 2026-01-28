export type EntityType = 'personal' | 'business';

export interface TaxConfig {
    citRateMicro: number; // 15% for revenue <= 3B
    citRateSmall: number; // 17% for revenue <= 50B
    citRateStandard: number; // 20%
    vatReduction: boolean; // True if valid until Dec 31, 2026
    pitDeductionSelf: number; // 15.5M
    pitDeductionDependent: number; // 6.2M
    rentalPitThreshold: number; // 500M/year
    rentalVatThreshold: number; // 200M/year
}

export interface Employee {
    id: string;
    name: string;
    role: string;
    baseSalary: number; // Lương thực nhận (Gross)
    insuranceSalary?: number; // Lương đóng BHXH (Optional, defaults to baseSalary)
    salaryType: 'gross' | 'net';
    dependents: number;
    isDirector: boolean; // Giám đốc (BHXH công ty đóng không được trừ thuế TNDN)
    isFamily?: boolean; // Người thân (Lương Net = Lợi nhuận chủ DN)
    isInsuranceExempt?: boolean;
    isInsuranceCompanyPaid?: boolean; // Công ty đóng thay BHXH (Phần NV) -> Tính vào chi phí Cty
    region: 'I' | 'II' | 'III' | 'IV';
    deductibleCost?: number; // Cost deductible for CIT
}

export interface InsuranceRates {
    employer: {
        social: number; // 17.5%
        health: number; // 3%
        unemployment: number; // 1%
    };
    employee: {
        social: number; // 8%
        health: number; // 1.5%
        unemployment: number; // 1%
    };
}

export interface MonthlyFinancials {
    month: number;
    year: number;
    revenue: number;
    expenses: number;
    deductibleExpenses: number;
    salaryCost: number; // Total cost to company (Gross + Employer Insurance)
    insuranceCost: number; // Employer part
    preTaxProfit: number;
    citTax: number;
    netProfit: number;
}
