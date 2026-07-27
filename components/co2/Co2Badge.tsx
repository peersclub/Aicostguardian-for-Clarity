'use client';

import React from 'react';
import { Leaf, TreePine, Smartphone, Car, AlertCircle } from 'lucide-react';

interface Co2BadgeProps {
  co2Grams: number;
  size?: 'sm' | 'md' | 'lg';
  showEquivalent?: boolean;
  variant?: 'green' | 'yellow' | 'red' | 'auto' | 'inline';
  className?: string;
  showSavings?: number;
  savedGrams?: number;
  equivalents?: {
    trees: number;
    kmDriving: number;
    phoneCharges: number;
  };
  showSaved?: boolean;
}

export function Co2Badge({
  co2Grams,
  size = 'md',
  showEquivalent = false,
  variant = 'auto',
  className = '',
  showSavings
}: Co2BadgeProps) {
  // Format CO2 value
  const formatCo2 = (grams: number) => {
    if (grams < 1) {
      return `${(grams * 1000).toFixed(1)}mg`;
    } else if (grams < 1000) {
      return `${grams.toFixed(1)}g`;
    } else {
      return `${(grams / 1000).toFixed(2)}kg`;
    }
  };

  // Calculate equivalents
  const equivalents = {
    trees: co2Grams / 59.6, // Daily absorption per tree
    kmDriving: co2Grams / 120,
    phoneCharges: co2Grams / 8,
  };

  // Determine variant based on CO2 amount
  const getVariant = () => {
    if (variant !== 'auto') return variant;
    if (co2Grams < 10) return 'green';
    if (co2Grams < 50) return 'yellow';
    return 'red';
  };

  const actualVariant = getVariant();

  // Size classes
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  // Variant classes (glass morphism style)
  const variantClasses = {
    green: 'bg-green-500/10 border-green-500/30 text-green-400',
    yellow: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
    red: 'bg-red-500/10 border-red-500/30 text-red-400',
    inline: 'bg-gray-500/10 border-gray-500/30 text-gray-400'
  };

  // Get icon based on variant
  const getIcon = () => {
    switch (actualVariant) {
      case 'green':
        return <Leaf className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />;
      case 'yellow':
        return <TreePine className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />;
      case 'red':
        return <AlertCircle className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />;
      case 'inline':
        return <Leaf className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />;
    }
  };

  // Get most relevant equivalent
  const getEquivalentText = () => {
    if (equivalents.phoneCharges < 1) {
      return `${(equivalents.phoneCharges * 100).toFixed(0)}% phone charge`;
    } else if (equivalents.phoneCharges < 10) {
      return `${equivalents.phoneCharges.toFixed(1)} phone charges`;
    } else if (equivalents.kmDriving < 100) {
      return `${equivalents.kmDriving.toFixed(1)}km driving`;
    } else {
      return `${equivalents.trees.toFixed(1)} tree days`;
    }
  };

  return (
    <div
      className={`
        inline-flex items-center gap-2 rounded-lg border backdrop-blur-xl
        ${sizeClasses[size]}
        ${variantClasses[actualVariant]}
        ${className}
      `}
    >
      {getIcon()}
      <span className="font-medium">
        {formatCo2(co2Grams)} CO₂
      </span>

      {showSavings !== undefined && showSavings > 0 && (
        <>
          <span className="opacity-70">•</span>
          <span className="text-green-400">
            ↓{formatCo2(showSavings)} saved
          </span>
        </>
      )}

      {showEquivalent && (
        <>
          <span className="opacity-70">•</span>
          <span className="opacity-90">
            {getEquivalentText()}
          </span>
        </>
      )}
    </div>
  );
}

export function Co2Impact({
  co2Grams,
  className = ''
}: {
  co2Grams: number;
  className?: string;
}) {
  const impact = co2Grams / 120; // km of driving

  return (
    <div className={`flex items-center gap-3 text-gray-400 ${className}`}>
      <div className="flex items-center gap-1">
        <Car className="w-4 h-4" />
        <span className="text-sm">
          {impact.toFixed(1)}km
        </span>
      </div>
      <div className="flex items-center gap-1">
        <Smartphone className="w-4 h-4" />
        <span className="text-sm">
          {(co2Grams / 8).toFixed(1)}×
        </span>
      </div>
      <div className="flex items-center gap-1">
        <TreePine className="w-4 h-4" />
        <span className="text-sm">
          {(co2Grams / 59.6).toFixed(2)} days
        </span>
      </div>
    </div>
  );
}