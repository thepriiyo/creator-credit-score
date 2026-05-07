"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ScoreArcProps {
  score: number;
  maxScore?: number;
  size?: number;
  strokeWidth?: number;
}

export const ScoreArc: React.FC<ScoreArcProps> = ({
  score,
  maxScore = 1000,
  size = 280,
  strokeWidth = 16,
}) => {
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const radius = (size - strokeWidth) / 2;
  const circumference = Math.PI * radius; // Half circle
  const progress = score / maxScore;
  const offset = circumference - progress * circumference;

  const getColor = (s: number) => {
    if (s >= 800) return "var(--accent-gold)";
    if (s >= 550) return "var(--accent-blue)";
    if (s >= 300) return "var(--status-warning)";
    return "var(--status-danger)";
  };

  const getLabel = (s: number) => {
    if (s >= 850) return "EXCEPTIONAL";
    if (s >= 700) return "STRONG";
    if (s >= 550) return "GOOD";
    if (s >= 400) return "FAIR";
    if (s >= 250) return "WEAK";
    return "POOR";
  };

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size / 1.5 }}>
      <svg width={size} height={size / 2 + strokeWidth} viewBox={`0 0 ${size} ${size / 2 + strokeWidth}`} className="transform rotate-180">
        {/* Background Track */}
        <path
          d={`M ${strokeWidth / 2},${size / 2} A ${radius},${radius} 0 0,1 ${size - strokeWidth / 2},${size / 2}`}
          fill="none"
          stroke="var(--light-gray)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity={0.3}
        />
        
        {/* Progress Arc */}
        <motion.path
          d={`M ${strokeWidth / 2},${size / 2} A ${radius},${radius} 0 0,1 ${size - strokeWidth / 2},${size / 2}`}
          fill="none"
          stroke={getColor(score)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={isMounted ? { strokeDashoffset: offset } : {}}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      
      {/* Center Content */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/4 text-center">
        <motion.span 
          initial={{ opacity: 0, y: 10 }}
          animate={isMounted ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5 }}
          className="block text-6xl font-bold tracking-tighter text-charcoal"
        >
          {score}
        </motion.span>
        <motion.span 
          initial={{ opacity: 0 }}
          animate={isMounted ? { opacity: 1 } : {}}
          transition={{ delay: 1 }}
          className="block text-xs font-semibold tracking-widest uppercase mt-1"
          style={{ color: getColor(score) }}
        >
          {getLabel(score)}
        </motion.span>
      </div>
    </div>
  );
};
