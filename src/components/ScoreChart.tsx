"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

const data = [
  { date: "2026-04-01", score: 680 },
  { date: "2026-04-08", score: 695 },
  { date: "2026-04-15", score: 710 },
  { date: "2026-04-22", score: 705 },
  { date: "2026-04-29", score: 725 },
  { date: "2026-05-05", score: 742 },
];

export const ScoreChart: React.FC<{ data?: { date: string; score: number }[] }> = ({ data: initialData }) => {
  const chartData = initialData && initialData.length > 0 
    ? (initialData.length === 1 
        ? [{ date: new Date(new Date(initialData[0].date).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), score: initialData[0].score - 20 }, ...initialData]
        : initialData)
    : data; // Fallback to mock for demo
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--brand-gold)" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="var(--brand-gold)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--light-gray)" opacity={0.5} />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'var(--muted-gray)', fontSize: 10 }}
            dy={10}
            tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          />
          <YAxis 
            domain={[0, 1000]} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'var(--muted-gray)', fontSize: 10 }}
            dx={-10}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'var(--charcoal)', 
              borderRadius: '12px', 
              border: 'none',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
              color: '#fff'
            }}
            itemStyle={{ color: 'var(--brand-gold)', fontWeight: 'bold' }}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey="score" 
            stroke="var(--brand-gold)" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorScore)" 
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
