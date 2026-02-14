/**
 * BenefitsFound Matching Engine v1.0
 * 
 * Takes user intake data and matches against the benefits database,
 * returning ranked programs with eligibility confidence scores.
 */

import benefitsDB from '../data/benefits-database.json';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface UserIntake {
  age: number;
  state: 'NY' | 'FL' | 'TX' | 'CA' | 'PA';
  annualIncome: number;
  householdSize: number;
  maritalStatus: 'single' | 'married' | 'widowed' | 'divorced';
  veteranStatus: boolean;
  wartimeVeteran?: boolean;
  housingStatus: 'owner' | 'renter';
  hasDisability: boolean;
  needsAidWithDailyActivities?: boolean;
  hasMedicare: boolean;
  hasMedicaid: boolean;
  recentLifeEvents: LifeEvent[];
  isCaregiver?: boolean;
  careRecipientAge?: number;
}

export type LifeEvent =
  | 'spouse_passed'
  | 'turned_65'
  | 'income_decreased'
  | 'became_disabled'
  | 'moved'
  | 'lost_health_insurance'
  | 'retired';

export interface MatchResult {
  programId: string;
  programName: string;
  level: string;
  category: string;
  description: string;
  estimatedAnnualValue: number;
  estimatedMonthlyValue: number | null;
  confidence: 'High' | 'Medium' | 'Low';
  matchReasons: string[];
  disqualifiers: string[];
  howToApply: string;
  applicationUrl: string | null;
  stateNotes: string | null;
  recertification: { frequency: string; method: string } | null;
}

export interface MatchingSummary {
  totalProgramsMatched: number;
  totalEstimatedAnnualValue: number;
  highConfidenceCount: number;
  mediumConfidenceCount: number;
  lowConfidenceCount: number;
  matches: MatchResult[];
  generatedAt: string;
  disclaimers: string[];
}

// ─── FPL Calculation ─────────────────────────────────────────────────────────

const FPL = benefitsDB.metadata.federalPovertyLevel2026;

export function calculateFPL(householdSize: number): number {
  return FPL.baseAmount + FPL.perAdditionalPerson * Math.max(0, householdSize - 1);
}

export function incomeAsFPLPercent(annualIncome: number, householdSize: number): number {
  return (annualIncome / calculateFPL(householdSize)) * 100;
}

// ─── Core Matching Function ──────────────────────────────────────────────────

export function matchBenefits(intake: UserIntake): MatchingSummary {
  const fplPercent = incomeAsFPLPercent(intake.annualIncome, intake.householdSize);
  const matches: MatchResult[] = [];

  for (const program of benefitsDB.programs) {
    // Skip programs not available in user's state
    const stateInfo = (program.states as Record<string, any>)[intake.state];
    if (!stateInfo || stateInfo.available === false) continue;

    const result = evaluateProgram(program, intake, fplPercent, stateInfo);
    if (result) {
      matches.push(result);
    }
  }

  // Sort: High confidence first, then by estimated value
  const confidenceOrder = { High: 0, Medium: 1, Low: 2 };
  matches.sort((a, b) => {
    const confDiff = confidenceOrder[a.confidence] - confidenceOrder[b.confidence];
    if (confDiff !== 0) return confDiff;
    return b.estimatedAnnualValue - a.estimatedAnnualValue;
  });

  const highCount = matches.filter(m => m.confidence === 'High').length;
  const medCount = matches.filter(m => m.confidence === 'Medium').length;
  const lowCount = matches.filter(m => m.confidence === 'Low').length;

  return {
    totalProgramsMatched: matches.length,
    totalEstimatedAnnualValue: matches.reduce((sum, m) => sum + m.estimatedAnnualValue, 0),
    highConfidenceCount: highCount,
    mediumConfidenceCount: medCount,
    lowConfidenceCount: lowCount,
    matches,
    generatedAt: new Date().toISOString(),
    disclaimers: [
      'BenefitsFound provides informational estimates only, not legal or financial advice.',
      'Actual eligibility is determined by the administering agency.',
      'Income limits and asset thresholds are approximate and may change.',
      'Estimated values are averages and your actual benefit may differ.',
    ],
  };
}

// ─── Per-Program Evaluation ──────────────────────────────────────────────────

function evaluateProgram(
  program: any,
  intake: UserIntake,
  fplPercent: number,
  stateInfo: any
): MatchResult | null {
  const reasons: string[] = [];
  const disqualifiers: string[] = [];
  let confidence: 'High' | 'Medium' | 'Low' = 'High';
  const elig = program.eligibility;

  // ── Age check ──
  if (elig.ageRequirement) {
    const minAge = elig.ageRequirement.minAge;
    const maxAge = elig.ageRequirement.maxAge;
    const orDisabled = elig.ageRequirement.orDisabled;

    if (minAge && intake.age < minAge) {
      if (orDisabled && intake.hasDisability) {
        reasons.push(`Qualifies via disability (under age ${minAge} but disabled)`);
      } else if (elig.ageRequirement.minAgeIfDisabled && intake.hasDisability && intake.age >= elig.ageRequirement.minAgeIfDisabled) {
        reasons.push(`Qualifies at age ${intake.age} with disability`);
      } else {
        return null; // Hard disqualifier
      }
    } else if (minAge) {
      reasons.push(`Meets age requirement (${intake.age} ≥ ${minAge})`);
    }

    if (maxAge && intake.age > maxAge) {
      return null;
    }

    // Caregiver program — check care recipient age
    if (elig.ageRequirement.careRecipientMinAge) {
      if (!intake.isCaregiver) return null;
      if (intake.careRecipientAge && intake.careRecipientAge < elig.ageRequirement.careRecipientMinAge) return null;
      reasons.push('Caregiver of eligible older adult');
    }
  }

  // ── Veteran check ──
  if (elig.veteranStatus === 'required' || elig.veteranStatus === 'required_or_surviving_spouse') {
    if (!intake.veteranStatus) {
      if (elig.veteranStatus === 'required_or_surviving_spouse' && intake.maritalStatus === 'widowed') {
        reasons.push('May qualify as surviving spouse of veteran');
        confidence = downgrade(confidence);
      } else {
        return null;
      }
    } else {
      reasons.push('Veteran status confirmed');
    }
    if (elig.wartimeService && !intake.wartimeVeteran) {
      reasons.push('Wartime service required — verify eligibility');
      confidence = downgrade(confidence);
    }
  }

  // ── Medicare/Medicaid check ──
  if (elig.medicareRequired && !intake.hasMedicare) {
    return null;
  }
  if (elig.medicareRequired && intake.hasMedicare) {
    reasons.push('Has Medicare coverage');
  }
  if (elig.notOnMedicaid && intake.hasMedicaid) {
    return null;
  }

  // ── Marital status / life event check ──
  if (elig.maritalStatus === 'widowed' || elig.lifeEvent === 'spouse_passed') {
    if (intake.maritalStatus !== 'widowed' && !intake.recentLifeEvents.includes('spouse_passed')) {
      return null;
    }
    reasons.push('Qualifying life event: loss of spouse');
  }

  // ── Housing status check ──
  if (elig.housingStatus === 'renter' && intake.housingStatus !== 'renter') return null;
  if (elig.housingStatus === 'owner' && intake.housingStatus !== 'owner') return null;
  if (elig.housingStatus) {
    reasons.push(`Housing status matches (${intake.housingStatus})`);
  }

  // ── Income check ──
  if (elig.income) {
    const incType = elig.income.type;

    if (incType === 'fpl_percent') {
      const limit = elig.income.individualLimit || elig.income.grossIncomeLimit;
      if (limit && fplPercent > limit) {
        return null;
      }
      if (limit) {
        reasons.push(`Income ${Math.round(fplPercent)}% FPL (limit: ${limit}%)`);
      }
    } else if (incType === 'fixed') {
      const limit = intake.maritalStatus === 'married'
        ? (elig.income.coupleLimit || elig.income.individualLimit)
        : elig.income.individualLimit;
      if (limit && intake.annualIncome > limit) {
        return null;
      }
      if (limit) {
        reasons.push(`Income $${intake.annualIncome.toLocaleString()} (limit: $${limit.toLocaleString()})`);
      }
    } else if (incType === 'va_means_test') {
      if (elig.income.maxAnnualIncome && intake.annualIncome > elig.income.maxAnnualIncome) {
        return null;
      }
      reasons.push('Meets VA income threshold');
    } else if (incType === 'sga') {
      // Can't fully verify SGA from intake; flag as medium
      confidence = downgrade(confidence);
      reasons.push('SGA (work earnings) limit applies — verify current employment');
    } else if (incType === 'area_median_income') {
      // We don't have AMI data per zip yet; estimate using FPL as proxy
      if (fplPercent > 200) {
        return null; // Very rough proxy
      }
      confidence = downgrade(confidence);
      reasons.push('Income appears to be within Area Median Income limits (estimate)');
    } else if (incType === 'medicaid_eligible') {
      if (!intake.hasMedicaid && fplPercent > 138) {
        confidence = downgrade(confidence);
        reasons.push('May need to first qualify for Medicaid');
      } else if (intake.hasMedicaid) {
        reasons.push('Has Medicaid coverage');
      } else {
        reasons.push('Income may qualify for Medicaid');
      }
    } else if (incType === 'varies_by_state') {
      // Check state-specific income limit
      if (stateInfo.incomeLimit && intake.annualIncome > stateInfo.incomeLimit) {
        return null;
      }
      if (stateInfo.incomeLimit) {
        reasons.push(`Income within state limit ($${stateInfo.incomeLimit.toLocaleString()})`);
      } else {
        confidence = downgrade(confidence);
        reasons.push('Income eligibility varies — check with local office');
      }
    }
  }

  // ── Disability check ──
  if (elig.disability === 'required' && !intake.hasDisability) {
    return null;
  }
  if (elig.needsAidAttendance && !intake.needsAidWithDailyActivities) {
    if (intake.hasDisability) {
      confidence = downgrade(confidence);
      reasons.push('May qualify if needing help with daily activities');
    } else {
      return null;
    }
  }

  // ── Functional need / nursing home level ──
  if (elig.nursingHomeLevelCare || elig.functionalNeed) {
    if (intake.needsAidWithDailyActivities) {
      reasons.push('Needs assistance with daily activities');
    } else if (intake.hasDisability || intake.age >= 75) {
      confidence = downgrade(confidence);
      reasons.push('May qualify based on functional assessment');
    } else {
      confidence = 'Low' as const;
      reasons.push('Requires functional needs assessment');
    }
  }

  // ── Caregiver program check ──
  if (elig.caregiverProgram && !intake.isCaregiver) {
    return null;
  }

  // ── Build result ──
  if (reasons.length === 0) {
    reasons.push('Meets general eligibility criteria');
  }

  // Add state-specific value adjustments
  let adjustedAnnualValue = program.estimatedAnnualValue;
  if (stateInfo.stateSupplementAmount) {
    adjustedAnnualValue += stateInfo.stateSupplementAmount * 12;
  }

  return {
    programId: program.id,
    programName: stateInfo.programName || program.name,
    level: program.level,
    category: program.category,
    description: program.description,
    estimatedAnnualValue: adjustedAnnualValue,
    estimatedMonthlyValue: program.estimatedMonthlyValue,
    confidence,
    matchReasons: reasons,
    disqualifiers,
    howToApply: program.howToApply,
    applicationUrl: stateInfo.applicationUrl || stateInfo.onlineApplication || program.applicationUrl,
    stateNotes: stateInfo.notes || null,
    recertification: program.recertification || null,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function downgrade(confidence: 'High' | 'Medium' | 'Low'): 'High' | 'Medium' | 'Low' {
  if (confidence === 'High') return 'Medium';
  if (confidence === 'Medium') return 'Low';
  return 'Low';
}

/**
 * Re-run matching after a life event change and return newly eligible programs.
 */
export function matchAfterLifeEvent(
  previousMatches: MatchResult[],
  updatedIntake: UserIntake
): { newMatches: MatchResult[]; allMatches: MatchingSummary } {
  const allMatches = matchBenefits(updatedIntake);
  const previousIds = new Set(previousMatches.map(m => m.programId));
  const newMatches = allMatches.matches.filter(m => !previousIds.has(m.programId));
  return { newMatches, allMatches };
}
