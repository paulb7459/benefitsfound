'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, User, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-center">
            <Heart className="h-8 w-8 text-gold mr-3" />
            <span className="text-2xl font-bold text-navy">BenefitsFound</span>
          </Link>

          <nav className="hidden md:flex space-x-8">
            <Link 
              href="/screener" 
              className="text-large text-navy hover:text-gold transition-colors"
            >
              Check Benefits
            </Link>
            {user && (
              <Link 
                href="/dashboard" 
                className="text-large text-navy hover:text-gold transition-colors"
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            ) : user ? (
              <div className="flex items-center space-x-3">
                <Link 
                  href="/dashboard"
                  className="flex items-center text-navy hover:text-gold transition-colors"
                >
                  <User className="h-5 w-5 mr-1" />
                  <span className="text-large">Dashboard</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center text-navy hover:text-gold transition-colors"
                >
                  <LogOut className="h-5 w-5 mr-1" />
                  <span className="text-large">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  href="/auth/signin"
                  className="text-large text-navy hover:text-gold transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth/signup"
                  className="btn-primary text-large"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}