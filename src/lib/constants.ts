import { TaxConfig, InsuranceRates } from '@/types';

export const TAX_CONFIG_2026: TaxConfig = {
    citRateMicro: 0.15,
    citRateSmall: 0.15,
    citRateStandard: 0.20,
    vatReduction: true,
    pitDeductionSelf: 15_500_000,
    pitDeductionDependent: 6_200_000,
    rentalPitThreshold: 500_000_000,
    rentalVatThreshold: 200_000_000,
};

export const INSURANCE_RATES_2026: InsuranceRates = {
    employer: {
        social: 0.175,
        health: 0.03,
        unemployment: 0.01,
    },
    employee: {
        social: 0.08,
        health: 0.015,
        unemployment: 0.01,
    },
};

export const REGIONAL_MINIMUM_WAGE_2026 = {
    I: 5_310_000,
    II: 4_730_000,
    III: 4_140_000,
    IV: 3_700_000,
};

// Max salary for Social Insurance calculation (20 x Base Salary)
// Note: Base salary (lương cơ sở) might change, assuming current or new 2026 value?
// Using strict 2026 assumption or safe fallback.
// Current base salary is 2.34M (since July 1 2024). 
// Assuming it might stay or increase. Let's define a constant for it.
export const BASE_SALARY_2026 = 2_340_000;
export const MAX_INSURANCE_SALARY = 20 * BASE_SALARY_2026;

export const PIT_BRACKETS_2026 = [
    { max: 10_000_000, rate: 0.05 },
    { max: 30_000_000, rate: 0.15 },
    { max: 60_000_000, rate: 0.25 },
    { max: 100_000_000, rate: 0.30 },
    { max: Infinity, rate: 0.35 },
];
