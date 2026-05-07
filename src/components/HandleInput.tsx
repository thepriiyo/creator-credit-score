"use client";

import React, { useState } from "react";
import { Video, Camera, Search, ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HandleInputProps {
  onSearch: (handle: string, platform: 'youtube' | 'instagram') => void;
  isLoading?: boolean;
}

export const HandleInput: React.FC<HandleInputProps> = ({ onSearch, isLoading }) => {
  const [platform, setPlatform] = useState<'youtube' | 'instagram'>('youtube');
  const [handle, setHandle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let cleanHandle = handle.trim();
    if (!cleanHandle) return;

    // Clean URL prefixes if user pastes full links
    if (cleanHandle.includes('instagram.com/')) {
      cleanHandle = cleanHandle.split('instagram.com/')[1].split('/')[0].split('?')[0];
    } else if (cleanHandle.includes('youtube.com/')) {
      cleanHandle = cleanHandle.split('youtube.com/')[1].split('/')[0].split('?')[0];
    }
    
    // Clean `@` prefix
    cleanHandle = cleanHandle.replace(/^@/, '');

    if (cleanHandle) {
      onSearch(cleanHandle, platform);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex justify-center space-x-4 mb-6">
        <button
          onClick={() => setPlatform('youtube')}
          className={cn(
            "flex items-center px-4 py-2 rounded-full border transition-all duration-300",
            platform === 'youtube' 
              ? "bg-charcoal text-white border-charcoal shadow-lg" 
              : "bg-white text-muted-gray border-light-gray hover:border-muted-gray"
          )}
        >
          <Video className="w-4 h-4 mr-2" />
          <span className="text-sm font-medium">YouTube</span>
        </button>
        <button
          onClick={() => setPlatform('instagram')}
          className={cn(
            "flex items-center px-4 py-2 rounded-full border transition-all duration-300",
            platform === 'instagram' 
              ? "bg-charcoal text-white border-charcoal shadow-lg" 
              : "bg-white text-muted-gray border-light-gray hover:border-muted-gray"
          )}
        >
          <Camera className="w-4 h-4 mr-2" />
          <span className="text-sm font-medium">Instagram</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-muted-gray group-focus-within:text-brand-gold transition-colors" />
        </div>
        <input
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder={platform === 'youtube' ? "@handle or channel URL" : "@username"}
          disabled={isLoading}
          className="w-full pl-14 pr-32 py-5 bg-white border border-light-gray rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold transition-all shadow-sm group-hover:shadow-md disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isLoading || !handle.trim()}
          className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center px-6 py-3 bg-brand-navy text-white rounded-xl font-semibold hover:bg-black transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Analyze <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>
      
      <p className="mt-4 text-center text-sm text-muted-gray">
        Enter a public handle to generate an instant credibility score.
      </p>
    </div>
  );
};
