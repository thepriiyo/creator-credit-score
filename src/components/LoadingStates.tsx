"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";

const steps = [
  "Detecting platform and validating handle...",
  "Connecting to profile...",
  "Reading public metrics...",
  "Analysing engagement patterns...",
  "Running scoring model...",
  "Generating your report..."
];

export const LoadingStates: React.FC<{ activeIndex: number }> = ({ activeIndex }) => {
  return (
    <div className="w-full max-w-md mx-auto bg-white p-8 rounded-3xl border border-light-gray shadow-xl">
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-brand-gold/10 rounded-2xl text-brand-gold">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-charcoal">Intelligence Engine</h3>
          <p className="text-sm text-muted-gray">Orchestrating high-confidence analysis</p>
        </div>
      </div>

      <div className="space-y-6">
        {steps.map((step, idx) => {
          const isComplete = idx < activeIndex;
          const isActive = idx === activeIndex;
          
          return (
            <div key={idx} className="flex items-start space-x-4">
              <div className="mt-1">
                {isComplete ? (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  </motion.div>
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-brand-gold animate-spin" />
                ) : (
                  <Circle className="w-5 h-5 text-light-gray" />
                )}
              </div>
              <div className={isActive ? "text-charcoal font-medium" : isComplete ? "text-muted-gray" : "text-light-gray"}>
                {step}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-10 pt-6 border-t border-light-gray">
        <div className="w-full bg-light-gray h-1.5 rounded-full overflow-hidden">
          <motion.div 
            className="bg-brand-gold h-full"
            initial={{ width: "0%" }}
            animate={{ width: `${(activeIndex / steps.length) * 100}%` }}
          />
        </div>
        <div className="flex justify-between mt-3">
          <span className="text-xs font-bold text-muted-gray uppercase tracking-widest">Pipeline Progress</span>
          <span className="text-xs font-bold text-brand-gold">{Math.round((activeIndex / steps.length) * 100)}%</span>
        </div>
      </div>
    </div>
  );
};
