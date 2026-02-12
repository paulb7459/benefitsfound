import { BENEFITS_DATABASE, BenefitProgram, calculateFPL } from './benefits-data';

export interface UserProfile {
  fullName: string;
  dateOfBirth: string;
  zipCode: string;
  householdSize: number;
  annualHouseholdIncome: number;
  veteranStatus: boolean;
  housingStatus: 'owner' | 'renter';
  maritalStatus: 'single' | 'married' | 'widowed' | 'divorced';
  medicareStatus: 'none' | 'medicare' | 'medicaid' | 'both';
  recentLifeEvents: string[];
}

export interface BenefitMatch {
  program: BenefitProgram;
  eligibilityConfidence: 'High' | 'Medium' | 'Low';
  reasons: string[];
  estimatedAnnualValue: number;
}

export function calculateAge(dateOfBirth: string): number {
  const birth = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

export function calculateIncomeAsPercentageOfFPL(
  annualIncome: number,
  householdSize: number
): number {
  const fpl = calculateFPL(householdSize);
  return (annualIncome / fpl) * 100;
}

export function matchBenefits(profile: UserProfile): BenefitMatch[] {
  const age = calculateAge(profile.dateOfBirth);
  const incomePercentFPL = calculateIncomeAsPercentageOfFPL(
    profile.annualHouseholdIncome,
    profile.householdSize
  );

  const matches: BenefitMatch[] = [];

  for (const program of BENEFITS_DATABASE) {
    const eligibilityCheck = checkEligibility(program, profile, age, incomePercentFPL);
    
    if (eligibilityCheck.isEligible) {
      matches.push({
        program,
        eligibilityConfidence: eligibilityCheck.confidence,
        reasons: eligibilityCheck.reasons,
        estimatedAnnualValue: program.estimatedAnnualValue
      });
    }
  }

  // Sort by estimated annual value (highest first)
  return matches.sort((a, b) => b.estimatedAnnualValue - a.estimatedAnnualValue);
}

interface EligibilityCheck {
  isEligible: boolean;
  confidence: 'High' | 'Medium' | 'Low';
  reasons: string[];
}

function checkEligibility(
  program: BenefitProgram,
  profile: UserProfile,
  age: number,
  incomePercentFPL: number
): EligibilityCheck {
  const reasons: string[] = [];
  let confidence: 'High' | 'Medium' | 'Low' = 'High';
  let isEligible = true;

  // Age requirements
  if (program.requirements.minAge && age < program.requirements.minAge) {
    return { isEligible: false, confidence: 'High', reasons: [`Must be at least ${program.requirements.minAge} years old`] };
  }
  
  if (program.requirements.maxAge && age > program.requirements.maxAge) {
    return { isEligible: false, confidence: 'High', reasons: [`Must be under ${program.requirements.maxAge} years old`] };
  }

  if (program.requirements.minAge && age >= program.requirements.minAge) {
    reasons.push(`Meets age requirement (${age} years old)`);
  }

  // Income requirements
  if (program.requirements.incomeThreshold) {
    if (incomePercentFPL > program.requirements.incomeThreshold) {
      return { 
        isEligible: false, 
        confidence: 'High', 
        reasons: [`Income too high (${Math.round(incomePercentFPL)}% of Federal Poverty Level, limit is ${program.requirements.incomeThreshold}%)`] 
      };
    }
    reasons.push(`Meets income requirement (${Math.round(incomePercentFPL)}% of FPL, under ${program.requirements.incomeThreshold}% limit)`);
  }

  // Veteran status
  if (program.requirements.veteranStatus !== undefined) {
    if (program.requirements.veteranStatus && !profile.veteranStatus) {
      return { isEligible: false, confidence: 'High', reasons: ['Must be a veteran'] };
    }
    if (program.requirements.veteranStatus && profile.veteranStatus) {
      reasons.push('Veteran status confirmed');
    }
  }

  // Medicare/Medicaid status
  if (program.requirements.medicareStatus && program.requirements.medicareStatus !== 'any') {
    const hasCorrectStatus = checkMedicareStatus(profile.medicareStatus, program.requirements.medicareStatus);
    if (!hasCorrectStatus) {
      return { 
        isEligible: false, 
        confidence: 'High', 
        reasons: [`Requires ${program.requirements.medicareStatus} status`] 
      };
    }
    reasons.push(`Has required ${program.requirements.medicareStatus} status`);
  }

  // Marital status
  if (program.requirements.maritalStatus && program.requirements.maritalStatus !== 'any') {
    if (profile.maritalStatus !== program.requirements.maritalStatus) {
      return { 
        isEligible: false, 
        confidence: 'High', 
        reasons: [`Requires ${program.requirements.maritalStatus} marital status`] 
      };
    }
    reasons.push(`Meets marital status requirement (${profile.maritalStatus})`);
  }

  // Housing status
  if (program.requirements.housingStatus && program.requirements.housingStatus !== 'any') {
    if (profile.housingStatus !== program.requirements.housingStatus) {
      return { 
        isEligible: false, 
        confidence: 'High', 
        reasons: [`Requires ${program.requirements.housingStatus} housing status`] 
      };
    }
    reasons.push(`Meets housing requirement (${profile.housingStatus})`);
  }

  // Disability status
  if (program.requirements.disabilityStatus !== undefined) {
    // For MVP, we'll assume disability based on certain life events or age
    const hasDisability = profile.recentLifeEvents.includes('became disabled') || age >= 65;
    if (program.requirements.disabilityStatus && !hasDisability) {
      confidence = 'Medium';
      reasons.push('May need to verify disability status');
    }
    if (hasDisability) {
      reasons.push('Meets disability/age requirements');
    }
  }

  // Life events
  if (program.requirements.lifeEvents && program.requirements.lifeEvents.length > 0) {
    const hasRequiredEvent = program.requirements.lifeEvents.some(event => 
      profile.recentLifeEvents.includes(event)
    );
    if (!hasRequiredEvent) {
      // Some programs are triggered by life events but may still be available
      if (program.id === 'social-security-survivor') {
        return { 
          isEligible: false, 
          confidence: 'High', 
          reasons: ['Must have recent qualifying life event (spouse passing)'] 
        };
      }
      confidence = 'Low';
      reasons.push('No specific qualifying life events reported');
    } else {
      reasons.push('Has qualifying life event');
    }
  }

  // Special program-specific logic
  if (program.id === 'social-security-retirement' && age >= 62) {
    if (age < 67) {
      confidence = 'Medium';
      reasons.push('Early retirement available with reduced benefits');
    } else {
      reasons.push('Eligible for full retirement benefits');
    }
  }

  if (program.id === 'pace' && profile.medicareStatus !== 'both') {
    confidence = 'Medium';
    reasons.push('May need to qualify for both Medicare and Medicaid');
  }

  // If no income threshold but it's an income-based program, mark as medium confidence
  if (!program.requirements.incomeThreshold && ['snap', 'medicaid', 'liheap'].includes(program.id)) {
    confidence = 'Medium';
    reasons.push('Income verification may be required');
  }

  return { isEligible, confidence, reasons };
}

function checkMedicareStatus(
  userStatus: 'none' | 'medicare' | 'medicaid' | 'both',
  requiredStatus: 'none' | 'medicare' | 'medicaid' | 'both'
): boolean {
  if (requiredStatus === 'both') {
    return userStatus === 'both';
  }
  
  if (requiredStatus === 'medicare') {
    return userStatus === 'medicare' || userStatus === 'both';
  }
  
  if (requiredStatus === 'medicaid') {
    return userStatus === 'medicaid' || userStatus === 'both';
  }
  
  return userStatus === requiredStatus;
}

export function getTotalEstimatedValue(matches: BenefitMatch[]): number {
  return matches.reduce((total, match) => total + match.estimatedAnnualValue, 0);
}