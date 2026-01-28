import { TAX_CONFIG_2026 } from '../constants';

// Corporate Income Tax (CIT)
// Revenue in VND
export const calculateCIT = (revenue: number, deductibleExpenses: number, isMicro: boolean = false) => {
    const taxableIncome = Math.max(0, revenue - deductibleExpenses);

    let rate = TAX_CONFIG_2026.citRateStandard;

    // logic based on revenue tiers for 2026
    if (revenue <= 3_000_000_000) {
        rate = TAX_CONFIG_2026.citRateMicro; // 15%
    } else if (revenue <= 50_000_000_000) {
        rate = TAX_CONFIG_2026.citRateSmall; // 17%
    } else {
        rate = TAX_CONFIG_2026.citRateStandard; // 20%
    }

    return {
        taxableIncome,
        rate,
        taxAmount: taxableIncome * rate
    };
};

// Rental Tax (For individuals renting to company)
export const calculateRentalTax = (annualRentalIncome: number) => {
    const { rentalVatThreshold, rentalPitThreshold } = TAX_CONFIG_2026;

    let vatAmount = 0;
    let pitAmount = 0;

    // VAT Calculation (Threshold > 200M)
    // Search result says: "if annual revenue exceeds 200M, they will be subject to VAT... 5% applied to total taxable revenue"
    if (annualRentalIncome > rentalVatThreshold) {
        vatAmount = annualRentalIncome * 0.05;
    }

    // PIT Calculation (Threshold > 500M)
    // Search result says: "tax calculated only on the portion of revenue exceeding 500M... rate is 5%"
    if (annualRentalIncome > rentalPitThreshold) {
        const excess = annualRentalIncome - rentalPitThreshold;
        pitAmount = excess * 0.05;
    }

    return {
        grossRent: annualRentalIncome,
        vatAmount,
        pitAmount,
        totalTax: vatAmount + pitAmount,
        netReceived: annualRentalIncome - (vatAmount + pitAmount) // Assuming landlord pays tax
    };
};
