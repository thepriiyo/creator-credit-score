"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";


export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const supabase = createClient();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-10">
          <Logo size={48} className="flex-col space-x-0 space-y-4" />
          <p className="text-muted-gray mt-2">New Terminal Registration</p>
        </div>


        <div className="bg-white p-8 rounded-[2rem] border border-light-gray shadow-2xl">
          {success ? (
            <div className="text-center space-y-4 py-8">
              <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-charcoal">Verification Sent</h2>
              <p className="text-muted-gray">Please check your email to verify your terminal access credentials.</p>
              <Link href="/login" className="block text-brand-gold font-bold uppercase tracking-widest text-sm pt-4">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-muted-gray uppercase tracking-widest mb-2 px-1">Institutional Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-5 py-4 bg-bone border border-light-gray rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold transition-all"
                  placeholder="name@company.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-gray uppercase tracking-widest mb-2 px-1">Set Access Token</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-5 py-4 bg-bone border border-light-gray rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold transition-all"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="p-4 bg-status-danger/10 text-status-danger text-sm rounded-xl font-medium border border-status-danger/20">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-brand-navy text-white rounded-xl font-bold hover:bg-black transition-all flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Request Credentials <ArrowRight className="w-4 h-4 ml-2" /></>}
              </button>
            </form>
          )}
          
          {!success && (
            <div className="mt-8 pt-6 border-t border-light-gray text-center">
              <p className="text-sm text-muted-gray">
                Already have credentials? <Link href="/login" className="text-brand-gold font-bold">Sign In</Link>
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
