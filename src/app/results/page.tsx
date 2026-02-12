'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  DollarSign, 
  ExternalLink, 
  Download, 
  User, 
  ArrowLeft,
  TrendingUp,
  Shield,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { UserProfile, matchBenefits, BenefitMatch, getTotalEstimatedValue } from '@/lib/benefits-engine';

export default function ResultsPage() {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [matches, setMatches] = useState<BenefitMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedData = localStorage.getItem('benefitsScreenerData');
    if (!storedData) {
      router.push('/screener');
      return;
    }

    try {
      const profile: UserProfile = JSON.parse(storedData);
      setUserProfile(profile);
      
      const benefitMatches = matchBenefits(profile);
      setMatches(benefitMatches);
      setLoading(false);
    } catch (error) {
      console.error('Error processing screener data:', error);
      router.push('/screener');
    }
  }, [router]);

  const getConfidenceBadge = (confidence: 'High' | 'Medium' | 'Low') => {
    switch (confidence) {
      case 'High':
        return <span className="confidence-high">High Confidence</span>;
      case 'Medium':
        return <span className="confidence-medium">Medium Confidence</span>;
      case 'Low':
        return <span className="confidence-low">Low Confidence</span>;
    }
  };

  const getConfidenceIcon = (confidence: 'High' | 'Medium' | 'Low') => {
    switch (confidence) {
      case 'High':
        return <Shield className="h-5 w-5 text-green-600" />;
      case 'Medium':
        return <TrendingUp className="h-5 w-5 text-yellow-600" />;
      case 'Low':
        return <AlertTriangle className="h-5 w-5 text-gray-600" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalEstimatedValue = getTotalEstimatedValue(matches);

  if (loading) {
    return (
      <div className="min-h-screen bg-light-gray flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#d4a843] mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Finding your benefits...</p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-light-gray py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/screener"
            className="inline-flex items-center text-lg text-navy hover:text-gold transition-colors mb-4"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back to Screener
          </Link>
          
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-navy mb-4">
              Your Benefits Report
            </h1>
            <p className="text-xl text-gray-600 mb-2">
              Hello, {userProfile.fullName}
            </p>
            <p className="text-lg text-gray-600">
              Based on your information, here are the benefits you may qualify for
            </p>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-gradient-to-r from-[#1e3a5f] to-[#2a4d75] text-white rounded-lg p-8 mb-8">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-4xl font-bold text-[#d4a843] mb-2">
                {matches.length}
              </div>
              <div className="text-lg">Programs Found</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#d4a843] mb-2">
                {formatCurrency(totalEstimatedValue)}
              </div>
              <div className="text-lg">Total Annual Value</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#d4a843] mb-2">
                {matches.filter(m => m.eligibilityConfidence === 'High').length}
              </div>
              <div className="text-lg">High Confidence Matches</div>
            </div>
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-6">🔍</div>
            <h2 className="text-2xl font-bold text-navy mb-4">
              No Matches Found
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Based on the information provided, we didn't find any programs that match your current situation. 
              This could mean:
            </p>
            <ul className="text-left text-lg text-gray-600 max-w-lg mx-auto space-y-2 mb-8">
              <li>• Your income is above the thresholds for most programs</li>
              <li>• You may not meet age requirements yet</li>
              <li>• Additional programs may be available at the local level</li>
            </ul>
            <p className="text-lg text-navy font-semibold">
              Consider retaking the screener if your situation changes, or contact your local Area Agency on Aging 
              for personalized assistance.
            </p>
          </div>
        ) : (
          <>
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 justify-center mb-8">
              <button className="btn-secondary inline-flex items-center">
                <Download className="mr-2 h-5 w-5" />
                Download PDF Report
              </button>
              <Link href="/auth/signup" className="btn-outline inline-flex items-center">
                <User className="mr-2 h-5 w-5" />
                Save Results (Sign Up)
              </Link>
            </div>

            {/* Benefits List */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-navy mb-6">
                Your Matched Benefits ({matches.length} programs)
              </h2>

              {matches.map((match, index) => (
                <div key={match.program.id} className="card-benefit">
                  <div className="flex items-start justify-between">
                    <div className="flex-grow">
                      <div className="flex items-center mb-3">
                        {getConfidenceIcon(match.eligibilityConfidence)}
                        <h3 className="text-xl font-bold text-navy ml-2 mr-4">
                          {match.program.name}
                        </h3>
                        {getConfidenceBadge(match.eligibilityConfidence)}
                      </div>
                      
                      <p className="text-lg text-gray-700 mb-4">
                        {match.program.description}
                      </p>
                      
                      <div className="flex items-center text-2xl font-bold text-[#1e3a5f] mb-4">
                        <DollarSign className="h-6 w-6 mr-1" />
                        {formatCurrency(match.estimatedAnnualValue)} per year
                      </div>
                      
                      {match.reasons.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-navy mb-2">Why you may qualify:</h4>
                          <ul className="space-y-1">
                            {match.reasons.map((reason, reasonIndex) => (
                              <li key={reasonIndex} className="text-gray-700 flex items-start">
                                <span className="text-[#d4a843] mr-2">•</span>
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-gray-200">
                    <a
                      href={match.program.eligibilityUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline inline-flex items-center text-sm"
                    >
                      <FileText className="mr-2 h-4 w-4" />
                      Learn More
                    </a>
                    <a
                      href={match.program.applicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center text-sm"
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Apply Now
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Important Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
              <div className="flex">
                <AlertTriangle className="h-6 w-6 text-yellow-600 flex-shrink-0 mr-3 mt-0.5" />
                <div>
                  <h3 className="font-bold text-yellow-800 mb-2">Important Disclaimer</h3>
                  <p className="text-yellow-800">
                    This screening tool provides informational estimates only and does not guarantee eligibility 
                    or benefit amounts. Actual eligibility is determined by the administering agencies. 
                    Always verify requirements and apply directly through official channels. 
                    BenefitsFound is not affiliated with any government agency.
                  </p>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="card mt-8">
              <h2 className="text-2xl font-bold text-navy mb-6">Next Steps</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-semibold text-navy mb-3">1. Verify & Apply</h3>
                  <p className="text-gray-700">
                    Review the eligibility requirements for each program and apply directly 
                    through the official links provided.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-navy mb-3">2. Get Help</h3>
                  <p className="text-gray-700">
                    Contact your local Area Agency on Aging for free assistance with 
                    applications and additional local programs.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-navy mb-3">3. Save Your Results</h3>
                  <p className="text-gray-700">
                    Sign up for a free account to save your results, track renewals, 
                    and get updates when new benefits become available.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-navy mb-3">4. Share with Family</h3>
                  <p className="text-gray-700">
                    Download the PDF report to share with family members or caregivers 
                    who can help with the application process.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}