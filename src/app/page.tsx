"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HandleInput } from "@/components/HandleInput";
import { LoadingStates } from "@/components/LoadingStates";
import { ScoreArc } from "@/components/ScoreArc";
import { ShieldCheck, Zap, BarChart3, Globe } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { InviteFlow } from "@/components/InviteFlow";
import { toast } from "sonner";

export default function Home() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showResult, setShowResult] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [lastSearch, setLastSearch] = useState({ handle: "", platform: "" });


  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });
  }, []);

  const startAnalysis = async (handle: string, platform: string) => {
    setIsAnalyzing(true);
    setProgress(0);
    setShowResult(null);
    setIsPrivate(false);
    setLastSearch({ handle, platform });

    // Initial progress simulation (first 3 steps are quick UI transitions)
    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1000);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle, platform }),
      });

      const result = await response.json();
      
      if (!response.ok) {
        if (result.error === "PRIVATE_PROFILE") {
          setIsPrivate(true);
          setIsAnalyzing(false);
          return;
        }
        throw new Error(result.error || "Analysis failed");
      }


      // Finalize progress
      setProgress(6);
      setTimeout(() => {
        setIsAnalyzing(false);
        setShowResult(result.report);
      }, 800);

    } catch (error: any) {
      toast.error(error.message || "Failed to analyze profile.");
      setIsAnalyzing(false);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const report = showResult;

  return (
    <main className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <Logo size={32} />
        <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-muted-gray uppercase tracking-widest">

          <Link href="/methodology" className="hover:text-charcoal transition-colors">Methodology</Link>
          <a href="#" className="hover:text-charcoal transition-colors">Enterprise</a>
          {user ? (
            <Link href="/dashboard" className="px-5 py-2.5 bg-brand-navy text-white rounded-xl hover:bg-black transition-all">Dashboard</Link>
          ) : (
            <Link href="/login" className="px-5 py-2.5 bg-charcoal text-white rounded-xl hover:bg-black transition-all">Sign In</Link>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block px-4 py-1.5 bg-brand-gold/10 text-brand-gold rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              The Credit Bureau for Creators
            </span>
            <h1 className="text-6xl md:text-8xl font-bold text-charcoal mb-8 tracking-tighter leading-tight">
              Instantly audit <br />
              any creator's <span className="text-brand-gold italic">truth.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-muted-gray leading-relaxed mb-12">
              The first transparent, defensible scoring engine for the creator economy. Stop guessing. Start auditing with high-confidence intelligence.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <HandleInput onSearch={startAnalysis} isLoading={isAnalyzing} />
          </motion.div>
        </div>

        {/* Dynamic Display Area */}
        <div className="flex justify-center min-h-[400px]">
          <AnimatePresence mode="wait">
            {isAnalyzing && (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="pt-8"
              >
                <LoadingStates activeIndex={progress} />
              </motion.div>
            )}

            {isPrivate && (
              <InviteFlow handle={lastSearch.handle} platform={lastSearch.platform} />
            )}

            {showResult && !isPrivate && (

              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl bg-white border border-light-gray rounded-[2.5rem] shadow-2xl p-12 overflow-hidden"
              >
                <div className="grid md:grid-cols-2 gap-12 items-center">
                  <div className="flex flex-col items-center">
                    <ScoreArc score={report.total_score} />
                    <div className="mt-8 grid grid-cols-2 gap-4 w-full">
                      <div className="p-4 bg-bone rounded-2xl">
                        <span className="block text-xs font-bold text-muted-gray uppercase tracking-tighter">Confidence</span>
                        <span className="text-lg font-bold text-success uppercase">{report.confidence}</span>
                      </div>
                      <div className="p-4 bg-bone rounded-2xl">
                        <span className="block text-xs font-bold text-muted-gray uppercase tracking-tighter">Mode</span>
                        <span className="text-lg font-bold text-charcoal uppercase">Deterministic</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="pb-6 border-b border-light-gray">
                      <h2 className="text-3xl font-bold text-charcoal">Score Report</h2>
                      <p className="text-muted-gray">Analysis completed {new Date(report.created_at).toLocaleDateString()}</p>
                    </div>
                    
                    <div className="space-y-4">
                      {[
                        { label: "Engagement Authenticity", value: report.engagement_authenticity, max: 250 },
                        { label: "Audience Quality", value: report.audience_quality, max: 250 },
                        { label: "Growth Health", value: report.growth_health, max: 250 },
                        { label: "Content Consistency", value: report.content_consistency, max: 250 },
                      ].map((dim, i) => (
                        <div key={i}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-bold text-charcoal">{dim.label}</span>
                            <span className="text-sm font-bold">{dim.value}/{dim.max}</span>
                          </div>
                          <div className="w-full bg-light-gray h-2 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(dim.value / dim.max) * 100}%` }}
                              transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                              className="bg-brand-gold h-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <Link href={`/score/${report.id}`} className="block w-full py-4 bg-brand-gold text-white rounded-2xl font-bold hover:bg-brand-gold/90 transition-all mt-4 text-center">
                      View Detailed Breakdown
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Trust Pillars */}
      <section className="bg-charcoal py-24 text-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <Zap className="w-8 h-8 text-brand-gold" />
            <h3 className="text-xl font-bold">On-Demand</h3>
            <p className="text-muted-gray text-sm">Real-time scraping and scoring. No stale data from static databases.</p>
          </div>
          <div className="space-y-4">
            <ShieldCheck className="w-8 h-8 text-brand-gold" />
            <h3 className="text-xl font-bold">Transparent</h3>
            <p className="text-muted-gray text-sm">No black boxes. Every sub-score is explained in plain English.</p>
          </div>
          <div className="space-y-4">
            <BarChart3 className="w-8 h-8 text-brand-gold" />
            <h3 className="text-xl font-bold">Deterministic</h3>
            <p className="text-muted-gray text-sm">Same inputs, same day, same formula, same score. Every time.</p>
          </div>
          <div className="space-y-4">
            <Globe className="w-8 h-8 text-brand-gold" />
            <h3 className="text-xl font-bold">Universal</h3>
            <p className="text-muted-gray text-sm">Unified 0-1000 scale across YouTube and Instagram profiles.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
