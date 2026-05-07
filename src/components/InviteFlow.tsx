"use client";

import React, { useState } from "react";
import { Mail, ShieldAlert, Send, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export const InviteFlow: React.FC<{ handle: string; platform: string }> = ({ handle, platform }) => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInvite = async () => {
    setLoading(true);
    // Simulate sending invite
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSent(true);
    setLoading(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl bg-white border-2 border-brand-gold/30 rounded-[2.5rem] p-12 text-center shadow-xl"
    >
      {sent ? (
        <div className="space-y-6">
          <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-charcoal">Invite Dispatched</h2>
          <p className="text-muted-gray">
            We've sent a high-authority verification request to <span className="font-bold text-charcoal">{handle}</span>. 
            You will be notified once they connect their profile for a verified audit.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="text-brand-gold font-bold uppercase tracking-widest text-sm"
          >
            Start New Search
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="w-20 h-20 bg-brand-gold/10 text-brand-gold rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-charcoal">Private Profile Detected</h2>
            <p className="text-muted-gray mt-4 text-lg">
              The metrics for <span className="font-bold text-charcoal">{handle}</span> are restricted. 
              To generate a deterministic credit score, the creator must authorize a one-time data snapshot.
            </p>
          </div>
          
          <div className="bg-bone p-6 rounded-2xl border border-light-gray flex items-center justify-between text-left">
            <div>
              <div className="text-xs font-bold text-muted-gray uppercase tracking-widest">Action Required</div>
              <div className="font-bold text-charcoal mt-1 text-sm">Send Secure Verification Invite</div>
            </div>
            <button 
              onClick={handleInvite}
              disabled={loading}
              className="px-8 py-3 bg-brand-gold text-white rounded-xl font-bold hover:bg-brand-gold/90 transition-all flex items-center"
            >
              {loading ? "Sending..." : <>Dispatch Invite <Send className="w-4 h-4 ml-2" /></>}
            </button>
          </div>
          
          <p className="text-[10px] text-light-gray uppercase tracking-widest">
            Privacy Protected Audit Protocol v1.2
          </p>
        </div>
      )}
    </motion.div>
  );
};
