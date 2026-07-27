'use client';

import React, { useState } from 'react';
import { Info, X, Leaf, Lightbulb, ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Co2InfoBannerProps {
  className?: string;
  dismissible?: boolean;
}

export function Co2InfoBanner({ className = '', dismissible = true }: Co2InfoBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  return (
    <Card className={`bg-gradient-to-r from-emerald-900/20 to-green-900/10 border border-emerald-500/30 p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 p-2 bg-emerald-500/20 rounded-lg">
          <Lightbulb className="w-5 h-5 text-emerald-400" />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-emerald-400">
              How Are You Saving CO₂?
            </h3>
            {dismissible && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                onClick={() => setDismissed(true)}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          <p className="text-sm text-gray-300 mb-3">
            AI Cost Guardian's intelligent model selection automatically chooses the most efficient AI model
            for each query. Instead of using GPT-4 for everything, we select models like Claude Haiku or
            GPT-4o Mini for simpler tasks, dramatically reducing energy consumption and CO₂ emissions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="flex items-start gap-2">
              <Leaf className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-medium text-white">Smart Matching</span>
                <p className="text-gray-400">Each model is matched to task complexity</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Leaf className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-medium text-white">GPT-4 Baseline</span>
                <p className="text-gray-400">Savings compared to always using GPT-4</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Leaf className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-medium text-white">Real Impact</span>
                <p className="text-gray-400">Avg. 2.3g CO₂ saved per optimized query</p>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-emerald-500/20 flex items-center justify-between">
            <p className="text-xs text-gray-400">
              <Info className="w-3 h-3 inline mr-1" />
              CO₂ calculations based on datacenter energy consumption and carbon intensity
            </p>
            <a
              href="/sustainability-impact"
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              View Full Impact Report
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </Card>
  );
}
