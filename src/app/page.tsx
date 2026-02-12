import Link from 'next/link';
import { Search, Clock, FileText, TrendingUp, ArrowRight, DollarSign } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="bg-light-gray">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1e3a5f] to-[#2a4d75] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Stop Leaving <span className="text-[#d4a843]">$30 Billion</span> on the Table
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90 leading-relaxed">
              Every year, millions of seniors miss thousands of dollars in benefits they're legally entitled to. 
              Not because they don't qualify, but because nobody told them they could.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                href="/screener" 
                className="btn-primary text-xl px-8 py-4 inline-flex items-center"
              >
                Check Your Benefits Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <p className="text-lg opacity-80">
                Free • Takes 5 minutes • No signup required
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="text-4xl font-bold text-[#d4a843] mb-2">$30B</div>
              <div className="text-lg text-gray-600">In unclaimed benefits annually</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-[#d4a843] mb-2">2,500+</div>
              <div className="text-lg text-gray-600">Federal, state & local programs</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-[#d4a843] mb-2">60%</div>
              <div className="text-lg text-gray-600">Of qualifying seniors miss SNAP alone</div>
            </div>
          </div>
        </div>
      </section>

      {/* Why BenefitsFound - The 4 Pain Points */}
      <section className="py-20 bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-navy mb-6">
              Why BenefitsFound?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We solve the four biggest problems that keep eligible people from getting the help they deserve.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Pain Point 1 */}
            <div className="card">
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0">
                  <Search className="h-8 w-8 text-[#d4a843]" />
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-navy mb-2">
                    End the Scavenger Hunt
                  </h3>
                  <p className="text-lg text-gray-600 mb-4">
                    <strong>The Problem:</strong> Eligibility rules scattered across 50+ websites. 
                    Adult children waste 4-8 hours per parent just to identify what might apply.
                  </p>
                  <p className="text-lg text-[#1e3a5f]">
                    <strong>Our Solution:</strong> One intake form, instant matching across 
                    federal + state + local programs simultaneously.
                  </p>
                </div>
              </div>
            </div>

            {/* Pain Point 2 */}
            <div className="card">
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0">
                  <FileText className="h-8 w-8 text-[#d4a843]" />
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-navy mb-2">
                    Stop Groundhog Day Paperwork
                  </h3>
                  <p className="text-lg text-gray-600 mb-4">
                    <strong>The Problem:</strong> Re-entering the same data on every application. 
                    SNAP, Medicaid, LIHEAP — same info, different forms, hours of redundant entry.
                  </p>
                  <p className="text-lg text-[#1e3a5f]">
                    <strong>Our Solution:</strong> Save information once. Auto-populate 
                    applications. One profile → unlimited applications.
                  </p>
                </div>
              </div>
            </div>

            {/* Pain Point 3 */}
            <div className="card">
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0">
                  <Clock className="h-8 w-8 text-[#d4a843]" />
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-navy mb-2">
                    Never Miss a Renewal
                  </h3>
                  <p className="text-lg text-gray-600 mb-4">
                    <strong>The Problem:</strong> Benefits expire due to missed recertification. 
                    Each program has different schedules. People lose benefits they're still eligible for.
                  </p>
                  <p className="text-lg text-[#1e3a5f]">
                    <strong>Our Solution:</strong> Automated tracking and alerts at 90/60/30 days. 
                    Never lose benefits due to paperwork again.
                  </p>
                </div>
              </div>
            </div>

            {/* Pain Point 4 */}
            <div className="card">
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-[#d4a843]" />
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-navy mb-2">
                    Catch Life Change Benefits
                  </h3>
                  <p className="text-lg text-gray-600 mb-4">
                    <strong>The Problem:</strong> Major life events unlock new benefits, 
                    but nobody connects the dots. Spouse dies, you turn 65, income drops — 
                    thousands in new benefits go unclaimed.
                  </p>
                  <p className="text-lg text-[#1e3a5f]">
                    <strong>Our Solution:</strong> Life event triggers automatically 
                    re-scan for new eligibility. Get notified of newly available benefits.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-navy mb-6">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Three simple steps to discover your benefits
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-[#d4a843] text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-2xl font-bold text-navy mb-4">Answer 10 Questions</h3>
              <p className="text-lg text-gray-600">
                Basic information about your age, income, household, and recent life changes.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#d4a843] text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-2xl font-bold text-navy mb-4">Get Instant Matches</h3>
              <p className="text-lg text-gray-600">
                Our engine scans federal, state, and local programs to find what you qualify for.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#d4a843] text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-2xl font-bold text-navy mb-4">Apply & Track</h3>
              <p className="text-lg text-gray-600">
                Get direct application links and track renewal dates so you never lose benefits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-[#1e3a5f]">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Discover What You're Missing
          </h2>
          <p className="text-xl text-white opacity-90 mb-8">
            The average qualifying senior is missing $3,000-7,000 per year. 
            Don't be one of them.
          </p>
          <Link 
            href="/screener" 
            className="btn-primary text-xl px-8 py-4 inline-flex items-center"
          >
            <DollarSign className="mr-2 h-6 w-6" />
            Check Your Benefits Now
          </Link>
        </div>
      </section>
    </div>
  );
}