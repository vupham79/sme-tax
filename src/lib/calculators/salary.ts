import { Employee } from '@/types';
import {
    INSURANCE_RATES_2026,
    MAX_INSURANCE_SALARY,
    PIT_BRACKETS_2026,
    REGIONAL_MINIMUM_WAGE_2026,
    TAX_CONFIG_2026
} from '../constants';

// Helper to calculate insurance amount
const calculateInsurance = (salary: number, rate: number, region: Employee['region']) => {
    const minWage = REGIONAL_MINIMUM_WAGE_2026[region];
    // Salary base for insurance is capped at 20x base salary
    const salaryBase = Math.min(Math.max(salary, minWage), MAX_INSURANCE_SALARY);
    return salaryBase * rate;
};

export const calculateEmployeeSalary = (employee: Employee) => {
    const { baseSalary, insuranceSalary, region, dependents, isInsuranceExempt, isDirector } = employee;

    // NOTE: Simply treating baseSalary as GROSS for now.
    const grossSalary = baseSalary;
    // Use insuranceSalary if provided, otherwise default to grossSalary
    const actualInsuranceSalary = insuranceSalary !== undefined ? insuranceSalary : grossSalary;

    // 1. Insurance (BHXH, BHYT, BHTN)
    // Calculated on `actualInsuranceSalary`
    const insuranceRates = INSURANCE_RATES_2026;

    let empSocial = 0, empHealth = 0, empUnemploy = 0;
    let compSocial = 0, compHealth = 0, compUnemploy = 0;

    if (!isInsuranceExempt && actualInsuranceSalary > 0) {
        // Employee Share
        empSocial = calculateInsurance(actualInsuranceSalary, insuranceRates.employee.social, region);
        empHealth = calculateInsurance(actualInsuranceSalary, insuranceRates.employee.health, region);
        empUnemploy = calculateInsurance(actualInsuranceSalary, insuranceRates.employee.unemployment, region);

        // Employer Share (Director usually pays full or company doesn't pay on their behalf in this specific context requested by user, or it's just not applicable as a cost per user request)
        if (!isDirector) {
            compSocial = calculateInsurance(actualInsuranceSalary, insuranceRates.employer.social, region);
            compHealth = calculateInsurance(actualInsuranceSalary, insuranceRates.employer.health, region);
            compUnemploy = calculateInsurance(actualInsuranceSalary, insuranceRates.employer.unemployment, region);
        }
    }

    const totalInsuranceEmployee = empSocial + empHealth + empUnemploy; // Deducted from Gross for PIT
    const totalInsuranceEmployer = compSocial + compHealth + compUnemploy; // Cost to company

    // 2. Personal Income Tax (PIT)
    // Taxable Income = Gross Salary - Exemptions (Lunch, Phone...) - Insurance(Employee) - Deductions(Self+Deps)
    const incomeBeforeTax = grossSalary - totalInsuranceEmployee;
    const personalDeduction = TAX_CONFIG_2026.pitDeductionSelf;
    const dependentDeduction = dependents * TAX_CONFIG_2026.pitDeductionDependent;

    const taxableIncome = Math.max(0, incomeBeforeTax - personalDeduction - dependentDeduction);

    let pitAmount = 0;
    if (taxableIncome > 0) {
        let remainingIncome = taxableIncome;
        let previousMax = 0;

        for (const bracket of PIT_BRACKETS_2026) {
            const range = bracket.max - previousMax;
            const taxableInRange = Math.min(remainingIncome, range);

            if (taxableInRange > 0) {
                pitAmount += taxableInRange * bracket.rate;
                remainingIncome -= taxableInRange;
                previousMax = bracket.max;
            } else {
                break;
            }
        }
    }

    // Net Salary = Gross - Insurance(Employee) - PIT
    const netSalary = grossSalary - totalInsuranceEmployee - pitAmount;

    // Total Cost (Cash Flow) = Gross + Insurance(Employer)
    // If Company pays Employee Share, add it to Total Cost
    let totalCostToCompany = grossSalary + totalInsuranceEmployer;
    if (employee.isInsuranceCompanyPaid) {
        totalCostToCompany += totalInsuranceEmployee;
    }

    // Deductible Cost for CIT
    // If Director: Salary is deductible (assumed), but Insurance(Employer) is NOT deductible.
    // Also, if Company pays Employee Share for Director, is it deductible?
    // Generally, if it's not part of labor contract as salary, it might be non-deductible.
    // Let's assume for now it follows standard non-deductible logic for Director's insurance.
    // So we add it to total cost but do NOT add it to deductible cost (or maybe we do if it's considered "salary" paid on behalf?)
    // Safe bet: Director Insurance (Employer part) = Non-deductible.
    // Director Insurance (Employee part paid by Company) = Likely Non-deductible if not grossed up.

    let deductibleCost = totalCostToCompany;
    if (isDirector) {
        // Exclude Employer Share
        deductibleCost = totalCostToCompany - totalInsuranceEmployer;

        // If Company pays Employee Share, also exclude it? 
        if (employee.isInsuranceCompanyPaid) {
            deductibleCost -= totalInsuranceEmployee;
        }
    }

    return {
        grossSalary,
        netSalary,
        insuranceSalary: actualInsuranceSalary,
        insurance: {
            employee: { social: empSocial, health: empHealth, unemployment: empUnemploy, total: totalInsuranceEmployee },
            employer: { social: compSocial, health: compHealth, unemployment: compUnemploy, total: totalInsuranceEmployer }
        },
        pit: pitAmount,
        totalCost: totalCostToCompany,
        deductibleCost: deductibleCost
    };
};
