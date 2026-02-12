'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { UserProfile } from '@/lib/benefits-engine';

const LIFE_EVENTS = [
  'turned 65',
  'spouse passed',
  'income changed',
  'moved',
  'retired',
  'became disabled',
  'none'
];

export default function ScreenerPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<UserProfile>({
    fullName: '',
    dateOfBirth: '',
    zipCode: '',
    householdSize: 1,
    annualHouseholdIncome: 0,
    veteranStatus: false,
    housingStatus: 'owner',
    maritalStatus: 'single',
    medicareStatus: 'none',
    recentLifeEvents: []
  });

  const totalSteps = 5;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleLifeEventChange = (event: string, checked: boolean) => {
    if (event === 'none') {
      setFormData(prev => ({
        ...prev,
        recentLifeEvents: checked ? ['none'] : []
      }));
      return;
    }

    setFormData(prev => {
      let newEvents = [...prev.recentLifeEvents];
      
      // Remove 'none' if it exists and we're adding an actual event
      if (checked && newEvents.includes('none')) {
        newEvents = newEvents.filter(e => e !== 'none');
      }
      
      if (checked) {
        newEvents = [...newEvents, event];
      } else {
        newEvents = newEvents.filter(e => e !== event);
      }
      
      return { ...prev, recentLifeEvents: newEvents };
    });
  };

  const handleSubmit = () => {
    // Store in localStorage for MVP
    localStorage.setItem('benefitsScreenerData', JSON.stringify(formData));
    router.push('/results');
  };

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1:
        return formData.fullName.trim() !== '' && formData.dateOfBirth !== '';
      case 2:
        return formData.zipCode.trim() !== '' && formData.householdSize > 0;
      case 3:
        return formData.annualHouseholdIncome >= 0;
      case 4:
        return true; // Veteran and housing status have defaults
      case 5:
        return true; // All fields have defaults
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-light-gray py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-navy mb-4">
            Benefits Screener
          </h1>
          <p className="text-xl text-gray-600">
            Answer a few questions to discover benefits you may qualify for
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
          <p className="text-center text-sm text-gray-600 mt-2">
            Step {currentStep} of {totalSteps}
          </p>
        </div>

        <div className="card max-w-2xl mx-auto">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Basic Information</h2>
              
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.fullName}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                />
                <p className="text-sm text-gray-600 mt-1">
                  We use this to determine age-based eligibility
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Household & Location */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Household & Location</h2>
              
              <div className="form-group">
                <label className="form-label">Zip Code</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.zipCode}
                  onChange={(e) => setFormData(prev => ({ ...prev, zipCode: e.target.value }))}
                  placeholder="Enter your zip code"
                  maxLength={10}
                />
                <p className="text-sm text-gray-600 mt-1">
                  Helps us identify local and state-specific programs
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">Household Size</label>
                <select
                  className="form-select"
                  value={formData.householdSize}
                  onChange={(e) => setFormData(prev => ({ ...prev, householdSize: parseInt(e.target.value) }))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(size => (
                    <option key={size} value={size}>
                      {size} {size === 1 ? 'person' : 'people'}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-1">
                  Total number of people living in your household
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Income */}
          {currentStep === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Household Income</h2>
              
              <div className="form-group">
                <label className="form-label">Annual Household Income</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    className="form-input pl-8"
                    value={formData.annualHouseholdIncome || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, annualHouseholdIncome: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Include income from all sources: Social Security, pensions, work, investments, etc.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Status Information */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Status Information</h2>
              
              <div className="form-group">
                <label className="form-label">Veteran Status</label>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="veteranStatus"
                      checked={formData.veteranStatus === true}
                      onChange={() => setFormData(prev => ({ ...prev, veteranStatus: true }))}
                      className="form-checkbox mr-2"
                    />
                    Yes, I am a veteran
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="veteranStatus"
                      checked={formData.veteranStatus === false}
                      onChange={() => setFormData(prev => ({ ...prev, veteranStatus: false }))}
                      className="form-checkbox mr-2"
                    />
                    No, I am not a veteran
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Housing Status</label>
                <select
                  className="form-select"
                  value={formData.housingStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, housingStatus: e.target.value as 'owner' | 'renter' }))}
                >
                  <option value="owner">Own my home</option>
                  <option value="renter">Rent my home</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Marital Status</label>
                <select
                  className="form-select"
                  value={formData.maritalStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, maritalStatus: e.target.value as any }))}
                >
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="widowed">Widowed</option>
                  <option value="divorced">Divorced</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 5: Medicare/Medicaid & Life Events */}
          {currentStep === 5 && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-6">Healthcare & Recent Changes</h2>
              
              <div className="form-group">
                <label className="form-label">Medicare/Medicaid Status</label>
                <select
                  className="form-select"
                  value={formData.medicareStatus}
                  onChange={(e) => setFormData(prev => ({ ...prev, medicareStatus: e.target.value as any }))}
                >
                  <option value="none">Neither Medicare nor Medicaid</option>
                  <option value="medicare">Medicare only</option>
                  <option value="medicaid">Medicaid only</option>
                  <option value="both">Both Medicare and Medicaid</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Recent Life Events (check all that apply)</label>
                <div className="space-y-3">
                  {LIFE_EVENTS.map(event => (
                    <label key={event} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.recentLifeEvents.includes(event)}
                        onChange={(e) => handleLifeEventChange(event, e.target.checked)}
                        className="form-checkbox mr-3"
                      />
                      <span className="text-lg capitalize">
                        {event === 'spouse passed' ? 'Spouse passed away' : 
                         event === 'became disabled' ? 'Became disabled' :
                         event}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Recent changes can unlock new benefits
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center px-6 py-3 text-lg font-semibold text-gray-600 hover:text-navy disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="mr-2 h-5 w-5" />
              Previous
            </button>

            {currentStep < totalSteps ? (
              <button
                onClick={nextStep}
                disabled={!isStepValid(currentStep)}
                className="btn-primary text-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
              >
                Next
                <ChevronRight className="ml-2 h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!isStepValid(currentStep)}
                className="btn-primary text-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
              >
                See My Benefits
                <Check className="ml-2 h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}