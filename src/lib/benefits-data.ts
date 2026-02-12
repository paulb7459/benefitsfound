export interface BenefitProgram {
  id: string;
  name: string;
  description: string;
  estimatedAnnualValue: number;
  category: 'healthcare' | 'financial' | 'housing' | 'food' | 'utilities' | 'transportation' | 'support';
  eligibilityUrl: string;
  applicationUrl: string;
  requirements: {
    minAge?: number;
    maxAge?: number;
    incomeThreshold?: number; // As percentage of FPL
    veteranStatus?: boolean;
    medicareStatus?: 'none' | 'medicare' | 'medicaid' | 'both';
    maritalStatus?: 'single' | 'married' | 'widowed' | 'divorced' | 'any';
    housingStatus?: 'owner' | 'renter' | 'any';
    disabilityStatus?: boolean;
    lifeEvents?: string[];
  };
}

export const FEDERAL_POVERTY_LEVEL_2026 = {
  baseAmount: 15650, // For 1 person
  additionalPerPerson: 5580
};

export function calculateFPL(householdSize: number): number {
  return FEDERAL_POVERTY_LEVEL_2026.baseAmount + 
         (FEDERAL_POVERTY_LEVEL_2026.additionalPerPerson * (householdSize - 1));
}

export const BENEFITS_DATABASE: BenefitProgram[] = [
  {
    id: 'social-security-retirement',
    name: 'Social Security Retirement Benefits',
    description: 'Monthly retirement income based on your work history.',
    estimatedAnnualValue: 21600, // $1,800/month average
    category: 'financial',
    eligibilityUrl: 'https://www.ssa.gov/benefits/retirement/',
    applicationUrl: 'https://www.ssa.gov/applyonline/',
    requirements: {
      minAge: 62
    }
  },
  {
    id: 'social-security-survivor',
    name: 'Social Security Survivor Benefits',
    description: 'Monthly income for surviving spouses and dependents.',
    estimatedAnnualValue: 18000, // $1,500/month average
    category: 'financial',
    eligibilityUrl: 'https://www.ssa.gov/survivors/',
    applicationUrl: 'https://www.ssa.gov/applyonline/',
    requirements: {
      maritalStatus: 'widowed',
      lifeEvents: ['spouse passed']
    }
  },
  {
    id: 'medicare-savings-qmb',
    name: 'Medicare Savings Program (QMB)',
    description: 'Help paying Medicare premiums, deductibles, and coinsurance.',
    estimatedAnnualValue: 2040, // $170/month average
    category: 'healthcare',
    eligibilityUrl: 'https://www.medicare.gov/your-medicare-costs/get-help-paying-costs/medicare-savings-programs',
    applicationUrl: 'https://www.medicare.gov/medicare-savings-programs/how-to-apply',
    requirements: {
      minAge: 65,
      incomeThreshold: 120, // 120% of FPL
      medicareStatus: 'medicare'
    }
  },
  {
    id: 'medicare-savings-slmb',
    name: 'Medicare Savings Program (SLMB)',
    description: 'Help paying Medicare Part B premiums.',
    estimatedAnnualValue: 1800, // $150/month
    category: 'healthcare',
    eligibilityUrl: 'https://www.medicare.gov/your-medicare-costs/get-help-paying-costs/medicare-savings-programs',
    applicationUrl: 'https://www.medicare.gov/medicare-savings-programs/how-to-apply',
    requirements: {
      minAge: 65,
      incomeThreshold: 135, // 135% of FPL
      medicareStatus: 'medicare'
    }
  },
  {
    id: 'snap',
    name: 'SNAP (Food Stamps)',
    description: 'Monthly assistance for purchasing nutritious food.',
    estimatedAnnualValue: 2300, // ~$192/month average for seniors
    category: 'food',
    eligibilityUrl: 'https://www.fns.usda.gov/snap/recipient/eligibility',
    applicationUrl: 'https://www.fns.usda.gov/snap/apply',
    requirements: {
      incomeThreshold: 130 // 130% of FPL (gross), 100% net
    }
  },
  {
    id: 'ssi',
    name: 'Supplemental Security Income (SSI)',
    description: 'Monthly cash assistance for disabled individuals with limited income.',
    estimatedAnnualValue: 9600, // $800/month average
    category: 'financial',
    eligibilityUrl: 'https://www.ssa.gov/benefits/ssi/',
    applicationUrl: 'https://www.ssa.gov/applyonline/',
    requirements: {
      minAge: 65,
      incomeThreshold: 75, // Very low income threshold
      disabilityStatus: true
    }
  },
  {
    id: 'liheap',
    name: 'LIHEAP (Utility Assistance)',
    description: 'Help paying heating and cooling bills.',
    estimatedAnnualValue: 600, // Average annual assistance
    category: 'utilities',
    eligibilityUrl: 'https://www.acf.hhs.gov/ocs/programs/liheap',
    applicationUrl: 'https://www.acf.hhs.gov/ocs/map/liheap-grantees',
    requirements: {
      incomeThreshold: 150 // 150% of FPL
    }
  },
  {
    id: 'medicaid',
    name: 'Medicaid',
    description: 'Comprehensive healthcare coverage for low-income individuals.',
    estimatedAnnualValue: 8000, // Average annual value
    category: 'healthcare',
    eligibilityUrl: 'https://www.medicaid.gov/medicaid/eligibility/index.html',
    applicationUrl: 'https://www.healthcare.gov/',
    requirements: {
      incomeThreshold: 138 // 138% of FPL in expansion states
    }
  },
  {
    id: 'medicare-extra-help',
    name: 'Medicare Extra Help (Part D)',
    description: 'Help paying for Medicare prescription drug coverage.',
    estimatedAnnualValue: 1500, // Average annual savings
    category: 'healthcare',
    eligibilityUrl: 'https://www.ssa.gov/benefits/medicare/prescriptionhelp/',
    applicationUrl: 'https://secure.ssa.gov/i1020/start',
    requirements: {
      minAge: 65,
      incomeThreshold: 150, // 150% of FPL
      medicareStatus: 'medicare'
    }
  },
  {
    id: 'property-tax-exemption',
    name: 'Senior Property Tax Exemption',
    description: 'Reduced property taxes for homeowners over 65.',
    estimatedAnnualValue: 1200, // Average annual savings
    category: 'housing',
    eligibilityUrl: 'https://www.taxadmin.org/property-tax-exemptions',
    applicationUrl: 'https://www.taxadmin.org/property-tax-exemptions',
    requirements: {
      minAge: 65,
      housingStatus: 'owner',
      incomeThreshold: 200 // Varies by state, 200% is common
    }
  },
  {
    id: 'va-pension',
    name: 'VA Pension',
    description: 'Monthly pension for wartime veterans with limited income.',
    estimatedAnnualValue: 9600, // ~$800/month average
    category: 'financial',
    eligibilityUrl: 'https://www.va.gov/pension/',
    applicationUrl: 'https://www.va.gov/pension/how-to-apply/',
    requirements: {
      minAge: 65,
      veteranStatus: true,
      incomeThreshold: 150
    }
  },
  {
    id: 'va-aid-attendance',
    name: 'VA Aid & Attendance',
    description: 'Additional benefits for veterans who need help with daily activities.',
    estimatedAnnualValue: 12000, // ~$1,000/month additional
    category: 'support',
    eligibilityUrl: 'https://www.va.gov/pension/aid-attendance-housebound/',
    applicationUrl: 'https://www.va.gov/pension/how-to-apply/',
    requirements: {
      veteranStatus: true,
      disabilityStatus: true,
      incomeThreshold: 200
    }
  },
  {
    id: 'section-8',
    name: 'Section 8 Housing Choice Voucher',
    description: 'Rental assistance to help afford safe, decent housing.',
    estimatedAnnualValue: 9600, // ~$800/month average assistance
    category: 'housing',
    eligibilityUrl: 'https://www.hud.gov/topics/housing_choice_voucher_program_section_8',
    applicationUrl: 'https://www.hud.gov/program_offices/public_indian_housing/programs/hcv/apply',
    requirements: {
      incomeThreshold: 80, // 80% of area median income
      housingStatus: 'renter'
    }
  },
  {
    id: 'lifeline',
    name: 'Lifeline (Phone/Internet Discount)',
    description: 'Discounted phone and internet service.',
    estimatedAnnualValue: 360, // $30/month discount
    category: 'utilities',
    eligibilityUrl: 'https://www.lifelinesupport.org/',
    applicationUrl: 'https://www.lifelinesupport.org/how-to-apply/',
    requirements: {
      incomeThreshold: 135 // 135% of FPL
    }
  },
  {
    id: 'pace',
    name: 'PACE (Program of All-Inclusive Care)',
    description: 'Comprehensive healthcare and social services.',
    estimatedAnnualValue: 15000, // Comprehensive care value
    category: 'healthcare',
    eligibilityUrl: 'https://www.medicare.gov/your-medicare-costs/other-ways-to-get-medicare/pace',
    applicationUrl: 'https://www.npaonline.org/find-pace-program',
    requirements: {
      minAge: 55,
      medicareStatus: 'both' // Medicaid eligible
    }
  },
  {
    id: 'senior-farmers-market',
    name: 'Senior Farmers Market Nutrition Program',
    description: 'Vouchers for fresh fruits and vegetables at farmers markets.',
    estimatedAnnualValue: 60, // $20-60 annually
    category: 'food',
    eligibilityUrl: 'https://www.fns.usda.gov/sfmnp/senior-farmers-market-nutrition-program',
    applicationUrl: 'https://www.fns.usda.gov/sfmnp/senior-farmers-market-nutrition-program',
    requirements: {
      minAge: 60,
      incomeThreshold: 185 // 185% of FPL
    }
  },
  {
    id: 'weatherization-assistance',
    name: 'Weatherization Assistance Program',
    description: 'Free home energy efficiency improvements.',
    estimatedAnnualValue: 2500, // One-time improvement value
    category: 'housing',
    eligibilityUrl: 'https://www.energy.gov/eere/wap/weatherization-assistance-program',
    applicationUrl: 'https://www.energy.gov/eere/wap/find-weatherization-assistance-program-your-area',
    requirements: {
      incomeThreshold: 200, // 200% of FPL
      housingStatus: 'owner'
    }
  },
  {
    id: 'state-pharmaceutical-assistance',
    name: 'State Pharmaceutical Assistance Program (SPAP)',
    description: 'Help paying for prescription medications.',
    estimatedAnnualValue: 800, // Average annual savings
    category: 'healthcare',
    eligibilityUrl: 'https://www.medicare.gov/drug-coverage-part-d/costs-for-medicare-drug-coverage/costs-in-the-coverage-gap/state-pharmaceutical-assistance-programs',
    applicationUrl: 'https://www.medicare.gov/drug-coverage-part-d/costs-for-medicare-drug-coverage/costs-in-the-coverage-gap/state-pharmaceutical-assistance-programs',
    requirements: {
      minAge: 65,
      incomeThreshold: 175 // Varies by state
    }
  },
  {
    id: 'tax-counseling-elderly',
    name: 'Tax Counseling for the Elderly (TCE)',
    description: 'Free tax preparation assistance.',
    estimatedAnnualValue: 300, // Value of professional tax prep
    category: 'financial',
    eligibilityUrl: 'https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers',
    applicationUrl: 'https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers',
    requirements: {
      minAge: 60
    }
  },
  {
    id: 'transportation-assistance',
    name: 'Senior Transportation Services',
    description: 'Reduced-cost or free transportation for medical appointments and errands.',
    estimatedAnnualValue: 600, // Average annual value
    category: 'transportation',
    eligibilityUrl: 'https://www.transit.dot.gov/funding/grants/enhanced-mobility-seniors-individuals-disabilities-section-5310',
    applicationUrl: 'https://www.transit.dot.gov/funding/grants/enhanced-mobility-seniors-individuals-disabilities-section-5310',
    requirements: {
      minAge: 60,
      incomeThreshold: 200
    }
  }
];