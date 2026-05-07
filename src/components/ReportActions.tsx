"use client";

import React from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";

export const ReportActions: React.FC = () => {
  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Creator Credit Score Audit',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  return (
    <div className="flex items-center space-x-3 no-print">
      <button 
        onClick={handleShare}
        className="p-2 bg-bone rounded-lg border border-light-gray hover:bg-light-gray transition-all"
      >
        <Share2 className="w-4 h-4" />
      </button>
      <button 
        onClick={handlePrint}
        className="flex items-center px-4 py-2 bg-charcoal text-white rounded-lg text-sm font-bold hover:bg-black transition-all"
      >
        <Download className="w-4 h-4 mr-2" /> Export PDF
      </button>
    </div>
  );
};
