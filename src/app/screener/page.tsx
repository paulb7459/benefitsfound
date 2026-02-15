'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Check, DollarSign, ExternalLink, Shield, TrendingUp, AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { UserIntake, LifeEvent, MatchingSummary, MatchResult, matchBenefits } from '@/lib/matching-engine';

const STATES = [
  { value: 'NY', label: 'New York' },
  { value: 'FL', label: 'Florida' },
  { value: 'TX', label: 'Texas' },
  { value: 'CA', label: 'California' },
  { value: 'PA', label: 'Pennsylvania' },
] as const;

const LIFE_EVENTS: { value: LifeEvent; label: string }[] = [
  { value: 'spouse_passed', label: 'Spouse passed away' },
  { value: 'turned_65', label: 'Recently turned 65' },
  { value: 'income_decreased', label: 'Income decreased' },
  { value: 'became_disabled', label: 'Became disabled' },
  { value: 'moved', label: 'Recently moved' },
  { value: 'lost_health_insurance', label: 'Lost health insurance' },
  { value: 'retired', label: 'Recently retired' },
];

const TOTAL_STEPS = 4;

export default function ScreenerPage() {
  const [step, setStep] = useState(1);
  const [results, setResults] = useState<MatchingSummary | null>(null);

  const [form, setForm] = useState({
    age: '' as string | number,
    state: '' as string,
    householdSize: 1,
    annualIncome: '' as string | number,
    maritalStatus: 'single' as UserIntake['maritalStatus'],
    veteranStatus: false,
    wartimeVeteran: false,
    hasDisability: false,
    needsAidWithDailyActivities: false,
    hasMedicare: false,
    hasMedicaid: false,
    housingStatus: 'owner' as UserIntake['housingStatus'],
    recentLifeEvents: [] as LifeEvent[],
    isCaregiver: false,
    careRecipientAge: '' as string | number,
  });

  const update = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const toggleLifeEvent = (event: LifeEvent) => {
    setForm(prev => ({
      ...prev,
      recentLifeEvents: prev.recentLifeEvents.includes(event)
        ? prev.recentLifeEvents.filter(e => e !== event)
        : [...prev.recentLifeEvents, event],
    }));
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return Number(form.age) > 0 && form.state !== '' && form.householdSize > 0;
      case 2: return form.annualIncome !== '' && Number(form.annualIncome) >= 0;
      case 3: return true;
      case 4: return true;
      default: return false;
    }
  };

  const handleSubmit = () => {
    const intake: UserIntake = {
      age: Number(form.age),
      state: form.state as UserIntake['state'],
      householdSize: form.householdSize,
      annualIncome: Number(form.annualIncome),
      maritalStatus: form.maritalStatus,
      veteranStatus: form.veteranStatus,
      wartimeVeteran: form.wartimeVeteran || undefined,
      housingStatus: form.housingStatus,
      hasDisability: form.hasDisability,
      needsAidWithDailyActivities: form.needsAidWithDailyActivities || undefined,
      hasMedicare: form.hasMedicare,
      hasMedicaid: form.hasMedicaid,
      recentLifeEvents: form.recentLifeEvents,
      isCaregiver: form.isCaregiver || undefined,
      careRecipientAge: form.isCaregiver && Number(form.careRecipientAge) > 0 ? Number(form.careRecipientAge) : undefined,
    };

    const summary = matchBenefits(intake);
    setResults(summary);
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  // ── Results view ──
  if (results) {
    return (
      <div className="min-h-screen bg-light-gray py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => setResults(null)}
            className="inline-flex items-center text-lg text-navy hover:text-gold transition-colors mb-6"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back to Screener
          </button>

          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-navy mb-2">Your Benefits Report</h1>
            <p className="text-xl text-gray-600">Here are the programs you may qualify for</p>
          </div>

          {/* Summary */}
          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a4d75] text-white rounded-lg p-8 mb-8">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-4xl font-bold text-[#d4a843] mb-1">{results.totalProgramsMatched}</div>
                <div className="text-lg">Programs Found</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-[#d4a843] mb-1">{formatCurrency(results.totalEstimatedAnnualValue)}</div>
                <div className="text-lg">Estimated Annual Value</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-[#d4a843] mb-1">{results.highConfidenceCount}</div>
                <div className="text-lg">High Confidence</div>
              </div>
            </div>
          </div>

          {results.matches.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-2xl mb-4">🔍</p>
              <h2 className="text-2xl font-bold text-navy mb-4">No Matches Found</h2>
              <p className="text-lg text-gray-600">Based on your information, we didn&apos;t find matching programs in our current database. Try adjusting your answers or contact your local Area Agency on Aging for help.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {results.matches.map((match) => (
                <MatchCard key={match.programId} match={match} formatCurrency={formatCurrency} />
              ))}
            </div>
          )}

          {/* Disclaimers */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
            <div className="flex">
              <AlertTriangle className="h-6 w-6 text-yellow-600 flex-shrink-0 mr-3 mt-0.5" />
              <div>
                <h3 className="font-bold text-yellow-800 mb-2">Important</h3>
                <ul className="text-yellow-800 space-y-1 text-base">
                  {results.disclaimers.map((d, i) => <li key={i}>• {d}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Form view ──
  return (
    <div className="min-h-screen bg-light-gray py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-navy mb-3">Benefits Screener</h1>
          <p className="text-xl text-gray-600">Answer a few simple questions to find benefits you may qualify for</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`flex items-center justify-center w-10 h-10 rounded-full text-lg font-bold ${s <= step ? 'bg-[#d4a843] text-white' : 'bg-gray-200 text-gray-500'}`}>
                {s < step ? <Check className="h-5 w-5" /> : s}
              </div>
            ))}
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} />
          </div>
          <p className="text-center text-base text-gray-600 mt-2">Step {step} of {TOTAL_STEPS}</p>
        </div>

        <div className="card">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">About You</h2>

              <div className="form-group">
                <label className="form-label">How old are you?</label>
                <input type="number" className="form-input" placeholder="e.g. 68" min="0" max="120"
                  value={form.age} onChange={e => update('age', e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Which state do you live in?</label>
                <select className="form-select" value={form.state} onChange={e => update('state', e.target.value)}>
                  <option value="">Select your state</option>
                  {STATES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <p className="text-sm text-gray-500 mt-1">We currently cover NY, FL, TX, CA, and PA</p>
              </div>

              <div className="form-group">
                <label className="form-label">How many people live in your household?</label>
                <select className="form-select" value={form.householdSize} onChange={e => update('householdSize', parseInt(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">What is your marital status?</label>
                <select className="form-select" value={form.maritalStatus} onChange={e => update('maritalStatus', e.target.value)}>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="widowed">Widowed</option>
                  <option value="divorced">Divorced</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 2: Financial */}
          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Your Income</h2>

              <div className="form-group">
                <label className="form-label">What is your total annual household income?</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">$</span>
                  <input type="number" className="form-input pl-8" placeholder="e.g. 24000" min="0"
                    value={form.annualIncome} onChange={e => update('annualIncome', e.target.value)} />
                </div>
                <p className="text-sm text-gray-500 mt-1">Include Social Security, pensions, work income, and investments</p>
              </div>
            </div>
          )}

          {/* Step 3: Status */}
          {step === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Your Status</h2>

              <div className="form-group">
                <label className="form-label">Are you a veteran?</label>
                <div className="flex gap-4">
                  <button type="button" onClick={() => update('veteranStatus', true)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.veteranStatus ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Yes
                  </button>
                  <button type="button" onClick={() => { update('veteranStatus', false); update('wartimeVeteran', false); }}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.veteranStatus ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    No
                  </button>
                </div>
              </div>

              {form.veteranStatus && (
                <div className="form-group">
                  <label className="form-label">Did you serve during wartime?</label>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => update('wartimeVeteran', true)}
                      className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.wartimeVeteran ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                      Yes
                    </button>
                    <button type="button" onClick={() => update('wartimeVeteran', false)}
                      className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.wartimeVeteran ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                      No
                    </button>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Do you have a disability?</label>
                <div className="flex gap-4">
                  <button type="button" onClick={() => update('hasDisability', true)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.hasDisability ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Yes
                  </button>
                  <button type="button" onClick={() => { update('hasDisability', false); update('needsAidWithDailyActivities', false); }}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.hasDisability ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    No
                  </button>
                </div>
              </div>

              {form.hasDisability && (
                <div className="form-group">
                  <label className="form-label">Do you need help with daily activities? (bathing, dressing, meals)</label>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => update('needsAidWithDailyActivities', true)}
                      className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.needsAidWithDailyActivities ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                      Yes
                    </button>
                    <button type="button" onClick={() => update('needsAidWithDailyActivities', false)}
                      className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.needsAidWithDailyActivities ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                      No
                    </button>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Do you have Medicare?</label>
                <div className="flex gap-4">
                  <button type="button" onClick={() => update('hasMedicare', true)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.hasMedicare ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Yes
                  </button>
                  <button type="button" onClick={() => update('hasMedicare', false)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.hasMedicare ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    No
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Do you have Medicaid?</label>
                <div className="flex gap-4">
                  <button type="button" onClick={() => update('hasMedicaid', true)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.hasMedicaid ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Yes
                  </button>
                  <button type="button" onClick={() => update('hasMedicaid', false)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.hasMedicaid ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    No
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Housing & Life Events */}
          {step === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Housing &amp; Life Changes</h2>

              <div className="form-group">
                <label className="form-label">Do you own or rent your home?</label>
                <div className="flex gap-4">
                  <button type="button" onClick={() => update('housingStatus', 'owner')}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.housingStatus === 'owner' ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Own
                  </button>
                  <button type="button" onClick={() => update('housingStatus', 'renter')}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.housingStatus === 'renter' ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Rent
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Are you a caregiver for an older adult?</label>
                <div className="flex gap-4">
                  <button type="button" onClick={() => update('isCaregiver', true)}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${form.isCaregiver ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    Yes
                  </button>
                  <button type="button" onClick={() => { update('isCaregiver', false); update('careRecipientAge', ''); }}
                    className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold border-2 transition-colors ${!form.isCaregiver ? 'border-[#d4a843] bg-[#d4a843]/10 text-[#1e3a5f]' : 'border-gray-300 text-gray-600 hover:border-gray-400'}`}>
                    No
                  </button>
                </div>
              </div>

              {form.isCaregiver && (
                <div className="form-group">
                  <label className="form-label">How old is the person you care for?</label>
                  <input type="number" className="form-input" placeholder="e.g. 82" min="0" max="120"
                    value={form.careRecipientAge} onChange={e => update('careRecipientAge', e.target.value)} />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Have any of these happened recently? (check all that apply)</label>
                <div className="space-y-3 mt-2">
                  {LIFE_EVENTS.map(ev => (
                    <label key={ev.value} className="flex items-center cursor-pointer">
                      <input type="checkbox" className="form-checkbox mr-3"
                        checked={form.recentLifeEvents.includes(ev.value)}
                        onChange={() => toggleLifeEvent(ev.value)} />
                      <span className="text-lg">{ev.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button onClick={() => setStep(s => s - 1)} disabled={step === 1}
              className="flex items-center px-6 py-3 text-lg font-semibold text-gray-600 hover:text-navy disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="mr-2 h-5 w-5" /> Back
            </button>

            {step < TOTAL_STEPS ? (
              <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}
                className="btn-primary text-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center">
                Next <ChevronRight className="ml-2 h-5 w-5" />
              </button>
            ) : (
              <button onClick={handleSubmit}
                className="btn-primary text-lg inline-flex items-center">
                See My Benefits <Check className="ml-2 h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MatchCard({ match, formatCurrency }: { match: MatchResult; formatCurrency: (n: number) => string }) {
  const badgeClass = match.confidence === 'High' ? 'confidence-high' : match.confidence === 'Medium' ? 'confidence-medium' : 'confidence-low';
  const Icon = match.confidence === 'High' ? Shield : match.confidence === 'Medium' ? TrendingUp : AlertTriangle;
  const iconColor = match.confidence === 'High' ? 'text-green-600' : match.confidence === 'Medium' ? 'text-yellow-600' : 'text-gray-500';

  return (
    <div className="card-benefit">
      <div className="flex items-center mb-3 flex-wrap gap-2">
        <Icon className={`h-5 w-5 ${iconColor}`} />
        <h3 className="text-xl font-bold text-navy mr-3">{match.programName}</h3>
        <span className={badgeClass}>{match.confidence} Confidence</span>
      </div>

      <p className="text-lg text-gray-700 mb-3">{match.description}</p>

      <div className="flex items-center text-2xl font-bold text-[#1e3a5f] mb-4">
        <DollarSign className="h-6 w-6 mr-1" />
        {formatCurrency(match.estimatedAnnualValue)} per year
      </div>

      {match.matchReasons.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-navy mb-2">Why you may qualify:</h4>
          <ul className="space-y-1">
            {match.matchReasons.map((r, i) => (
              <li key={i} className="text-gray-700 flex items-start">
                <span className="text-[#d4a843] mr-2">✓</span> {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-200">
        <p className="text-base text-gray-700 flex-grow"><strong>How to apply:</strong> {match.howToApply}</p>
        {match.applicationUrl && (
          <a href={match.applicationUrl} target="_blank" rel="noopener noreferrer"
            className="btn-primary inline-flex items-center text-sm whitespace-nowrap">
            <ExternalLink className="mr-2 h-4 w-4" /> Apply Now
          </a>
        )}
      </div>

      {match.stateNotes && (
        <p className="text-sm text-gray-500 mt-3 italic">{match.stateNotes}</p>
      )}
    </div>
  );
}
