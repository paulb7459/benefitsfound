'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Plus, 
  User, 
  DollarSign, 
  FileText, 
  Calendar,
  Eye,
  Trash2,
  TrendingUp,
  Users
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface SavedProfile {
  id: string;
  name: string;
  createdAt: string;
  benefitsCount: number;
  totalValue: number;
  lastScreened: string;
}

// Mock data for demonstration
const MOCK_PROFILES: SavedProfile[] = [
  {
    id: '1',
    name: 'Eleanor Martinez',
    createdAt: '2024-02-10',
    benefitsCount: 8,
    totalValue: 12400,
    lastScreened: '2024-02-10'
  },
  {
    id: '2',
    name: 'Robert Chen',
    createdAt: '2024-02-08',
    benefitsCount: 5,
    totalValue: 8200,
    lastScreened: '2024-02-08'
  },
  {
    id: '3',
    name: 'Maria Rodriguez',
    createdAt: '2024-02-05',
    benefitsCount: 11,
    totalValue: 15800,
    lastScreened: '2024-02-05'
  }
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<SavedProfile[]>(MOCK_PROFILES);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/auth/signin');
        return;
      }
      setUser(session.user);
      setLoading(false);
    });
  }, [router]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const totalClients = profiles.length;
  const totalBenefitsFound = profiles.reduce((sum, profile) => sum + profile.benefitsCount, 0);
  const totalValueManaged = profiles.reduce((sum, profile) => sum + profile.totalValue, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-light-gray flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#d4a843] mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-gray py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-navy mb-2">
                Dashboard
              </h1>
              <p className="text-xl text-gray-600">
                Welcome back! Manage your saved profiles and benefits.
              </p>
            </div>
            <Link 
              href="/screener"
              className="btn-primary inline-flex items-center"
            >
              <Plus className="mr-2 h-5 w-5" />
              Add New Profile
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <Users className="h-8 w-8 text-[#d4a843] mx-auto mb-3" />
            <div className="text-3xl font-bold text-navy mb-1">{totalClients}</div>
            <div className="text-gray-600">Total Profiles</div>
          </div>
          
          <div className="card text-center">
            <FileText className="h-8 w-8 text-[#d4a843] mx-auto mb-3" />
            <div className="text-3xl font-bold text-navy mb-1">{totalBenefitsFound}</div>
            <div className="text-gray-600">Benefits Found</div>
          </div>
          
          <div className="card text-center">
            <DollarSign className="h-8 w-8 text-[#d4a843] mx-auto mb-3" />
            <div className="text-3xl font-bold text-navy mb-1">{formatCurrency(totalValueManaged)}</div>
            <div className="text-gray-600">Total Annual Value</div>
          </div>
          
          <div className="card text-center">
            <TrendingUp className="h-8 w-8 text-[#d4a843] mx-auto mb-3" />
            <div className="text-3xl font-bold text-navy mb-1">
              {profiles.length > 0 ? formatCurrency(totalValueManaged / profiles.length) : '$0'}
            </div>
            <div className="text-gray-600">Avg Value per Profile</div>
          </div>
        </div>

        {/* Profiles List */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-navy">Saved Profiles</h2>
            <div className="text-gray-600">
              {profiles.length} {profiles.length === 1 ? 'profile' : 'profiles'}
            </div>
          </div>

          {profiles.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Profiles Yet</h3>
              <p className="text-gray-600 mb-6">
                Get started by adding your first profile to find available benefits.
              </p>
              <Link 
                href="/screener"
                className="btn-primary inline-flex items-center"
              >
                <Plus className="mr-2 h-5 w-5" />
                Add First Profile
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {profiles.map((profile) => (
                <div 
                  key={profile.id}
                  className="border border-gray-200 rounded-lg p-6 hover:border-[#d4a843] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-[#d4a843] text-white rounded-full w-12 h-12 flex items-center justify-center">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-navy">{profile.name}</h3>
                        <p className="text-gray-600">
                          Last screened: {formatDate(profile.lastScreened)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-8">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-navy">{profile.benefitsCount}</div>
                        <div className="text-sm text-gray-600">Benefits Found</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#d4a843]">
                          {formatCurrency(profile.totalValue)}
                        </div>
                        <div className="text-sm text-gray-600">Annual Value</div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button 
                          className="btn-outline px-4 py-2 text-sm inline-flex items-center"
                          onClick={() => {
                            // For MVP, this would navigate to a detailed view
                            alert('View profile details - Coming in full version');
                          }}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </button>
                        
                        <button 
                          className="text-red-600 hover:text-red-800 px-4 py-2 text-sm inline-flex items-center"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${profile.name}'s profile?`)) {
                              setProfiles(profiles.filter(p => p.id !== profile.id));
                            }
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Coming Soon Section */}
        <div className="mt-8 card bg-blue-50 border-blue-200">
          <div className="text-center">
            <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-navy mb-2">Coming Soon</h3>
            <p className="text-lg text-gray-700 mb-4">
              We're working on additional features to make benefits management even easier:
            </p>
            <ul className="text-left text-gray-700 max-w-lg mx-auto space-y-2">
              <li>• Automatic renewal reminders for your benefits</li>
              <li>• Life event triggers for new benefit eligibility</li>
              <li>• Multi-client management for caregivers</li>
              <li>• Direct application form pre-filling</li>
              <li>• Detailed reporting and analytics</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}