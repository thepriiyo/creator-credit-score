"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";


export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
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
          <p className="text-muted-gray mt-2">Intelligence Terminal Access</p>
        </div>


        <div className="bg-white p-8 rounded-[2rem] border border-light-gray shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-6">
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
              <label className="block text-xs font-bold text-muted-gray uppercase tracking-widest mb-2 px-1">Access Token (Password)</label>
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
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Access Terminal <ArrowRight className="w-4 h-4 ml-2" /></>}
            </button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-light-gray flex flex-col items-center space-y-4">
            <button className="text-sm font-semibold text-muted-gray hover:text-charcoal transition-colors">
              Request New Credentials
            </button>
            <div className="flex items-center text-[10px] text-light-gray uppercase tracking-widest">
              <ShieldCheck className="w-3 h-3 mr-1" /> Multi-Layer Encryption Active
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
