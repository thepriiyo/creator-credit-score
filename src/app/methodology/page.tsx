import React from "react";
import { ShieldCheck, BarChart3, Target, Activity, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import Link from "next/link";

export default function MethodologyPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="bg-white border-b border-light-gray sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/">
            <Logo size={28} />
          </Link>
          <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-muted-gray uppercase tracking-widest">
            <Link href="/" className="hover:text-charcoal transition-colors">Home</Link>
            <Link href="/login" className="px-5 py-2 bg-charcoal text-white rounded-lg hover:bg-black transition-all">Sign In</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-charcoal text-white py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tighter">
            The Scoring <span className="text-brand-gold italic">Methodology</span>
          </h1>
          <p className="text-xl text-muted-gray leading-relaxed max-w-2xl mx-auto">
            Creator Credit Score is a deterministic, transparent engine. We measure observable public signals to give brands defensible intelligence. No black boxes.
          </p>
        </div>
      </section>

      {/* Core Principles */}
      <section className="py-20 bg-bone">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-charcoal mb-12 text-center">How We Measure Quality</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-light-gray shadow-sm">
              <ShieldCheck className="w-8 h-8 text-brand-gold mb-4" />
              <h3 className="text-xl font-bold text-charcoal mb-2">Engagement Authenticity (35%)</h3>
              <p className="text-muted-gray leading-relaxed mb-4">
                Measures whether audience interaction reflects genuine human behavior. This is our most heavily weighted dimension to protect brands from bot-driven inflation.
              </p>
              <ul className="space-y-2 text-sm text-charcoal/80">
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Engagement Rate Benchmarking</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Comment-to-Like Ratio Analysis</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Interaction Variance Checks</li>
              </ul>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-light-gray shadow-sm">
              <Target className="w-8 h-8 text-brand-gold mb-4" />
              <h3 className="text-xl font-bold text-charcoal mb-2">Audience Quality (30%)</h3>
              <p className="text-muted-gray leading-relaxed mb-4">
                Evaluates whether the follower base exhibits characteristics of real, engaged humans rather than purchased audiences or follow-for-follow rings.
              </p>
              <ul className="space-y-2 text-sm text-charcoal/80">
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Follower/Following Ratios</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Growth-Engagement Coherence</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Tier-adjusted Expectations</li>
              </ul>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-light-gray shadow-sm">
              <Activity className="w-8 h-8 text-brand-gold mb-4" />
              <h3 className="text-xl font-bold text-charcoal mb-2">Growth Health (20%)</h3>
              <p className="text-muted-gray leading-relaxed mb-4">
                Analyses the velocity and sustainability of account growth. Rewards steady, compounding momentum rather than volatile viral spikes.
              </p>
              <ul className="space-y-2 text-sm text-charcoal/80">
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Content Performance Trends</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Engagement Spike Penalties</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Trajectory Stability</li>
              </ul>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-light-gray shadow-sm">
              <BarChart3 className="w-8 h-8 text-brand-gold mb-4" />
              <h3 className="text-xl font-bold text-charcoal mb-2">Content Consistency (15%)</h3>
              <p className="text-muted-gray leading-relaxed mb-4">
                Tracks posting reliability. Brands need creators who are dependable partners, not creators who post erratically and disappear.
              </p>
              <ul className="space-y-2 text-sm text-charcoal/80">
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Posting Frequency Scoring</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Interval Variance Checks</li>
                <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-2" /> Recency Decay Penalties</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* The 1000 Point Scale */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-charcoal mb-8">The 0-1000 Scale</h2>
          <p className="text-lg text-muted-gray mb-12">
            Every audit generates a unified score. This score is not an AI prediction; it is the weighted sum of the four dimensions above, normalized against the creator's follower tier.
          </p>

          <div className="space-y-4">
            {[
              { range: "850–1000", label: "Exceptional", desc: "Top-tier creator. All signals strongly positive. Low risk.", color: "bg-success text-white" },
              { range: "700–849", label: "Strong", desc: "Solid creator quality. Minor gaps acceptable. Good fit for most brands.", color: "bg-brand-navy text-white" },
              { range: "550–699", label: "Good", desc: "Competent creator with some areas of weakness. Suitable for targeted campaigns.", color: "bg-bone text-charcoal" },
              { range: "400–549", label: "Fair", desc: "Notable risk signals present. Proceed with additional due diligence.", color: "bg-warning text-white" },
              { range: "0–399", label: "Poor/Weak", desc: "Significant fraud signals, high-risk engagement, or near-zero activity.", color: "bg-danger text-white" }
            ].map((band, i) => (
              <div key={i} className="flex flex-col md:flex-row md:items-center border border-light-gray rounded-2xl overflow-hidden">
                <div className={`md:w-48 p-6 font-bold text-center ${band.color}`}>
                  <div className="text-2xl">{band.range}</div>
                  <div className="text-sm uppercase tracking-widest mt-1 opacity-80">{band.label}</div>
                </div>
                <div className="p-6 md:flex-1 text-charcoal">
                  {band.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
