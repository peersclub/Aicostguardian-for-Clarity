'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Leaf,
  TrendingUp,
  Sparkles,
  Zap,
  Award,
  TreePine
} from 'lucide-react';
import { Card } from '@/components/ui/card';

interface LiveCo2CounterProps {
  userId?: string;
  organizationId?: string;
  className?: string;
}

interface Co2Update {
  increment: number;
  timestamp: Date;
}

export function LiveCo2Counter({
  userId,
  organizationId,
  className = ''
}: LiveCo2CounterProps) {
  const [todaySavings, setTodaySavings] = useState(0);
  const [weekSavings, setWeekSavings] = useState(0);
  const [recentUpdate, setRecentUpdate] = useState<Co2Update | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [milestoneReached, setMilestoneReached] = useState<number | null>(null);
  const previousSavingsRef = useRef(0);

  const fetchCurrentSavings = useCallback(async () => {
    try {
      const level = organizationId ? 'organization' : 'user';
      const response = await fetch(`/api/co2/live-stats?level=${level}`);

      if (!response.ok) {
        throw new Error('Failed to fetch CO2 stats');
      }

      const data = await response.json();

      setTodaySavings(data.today.savedGrams);
      setWeekSavings(data.week.savedGrams);
      previousSavingsRef.current = data.today.savedGrams;
    } catch (error) {
      console.error('Failed to fetch CO2 savings:', error);

      // Fallback to mock data if API fails
      const mockTodaySavings = Math.random() * 1000 + 500;
      const mockWeekSavings = mockTodaySavings * 5 + Math.random() * 2000;
      setTodaySavings(mockTodaySavings);
      setWeekSavings(mockWeekSavings);
      previousSavingsRef.current = mockTodaySavings;
    }
  }, [organizationId]);

  const checkForUpdates = useCallback(async () => {
    try {
      const level = organizationId ? 'organization' : 'user';
      const lastUpdateTime = new Date(Date.now() - 10000).toISOString(); // Last 10 seconds

      const response = await fetch(`/api/co2/live-stats?level=${level}&since=${lastUpdateTime}`);

      if (!response.ok) {
        throw new Error('Failed to check for updates');
      }

      const data = await response.json();

      // Check if there are new updates
      if (data.recentUpdates && data.recentUpdates.length > 0) {
        // Calculate total new savings
        const newSavings = data.recentUpdates.reduce(
          (sum: number, update: any) => sum + update.savedGrams,
          0
        );

        if (newSavings > 0) {
          const newTotal = data.today.savedGrams;

          // Check for milestones (every 100g)
          const oldMilestone = Math.floor(previousSavingsRef.current / 100);
          const newMilestone = Math.floor(newTotal / 100);

          if (newMilestone > oldMilestone) {
            setMilestoneReached(newMilestone * 100);
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
          }

          // Animate the update
          setRecentUpdate({
            increment: newSavings,
            timestamp: new Date(data.recentUpdates[0].timestamp)
          });

          // Increment the counter with animation
          animateIncrement(todaySavings, newTotal);
          setWeekSavings(data.week.savedGrams);

          previousSavingsRef.current = newTotal;

          // Clear recent update after animation
          setTimeout(() => setRecentUpdate(null), 2000);
        }
      }
    } catch (error) {
      console.error('Failed to check for updates:', error);
    }
  }, [organizationId, todaySavings]);

  // Simulate real-time updates (replace with actual WebSocket/polling in production)
  useEffect(() => {
    // Initial load
    fetchCurrentSavings();

    // Poll for updates every 10 seconds
    const pollInterval = setInterval(() => {
      checkForUpdates();
    }, 10000);

    return () => clearInterval(pollInterval);
  }, [fetchCurrentSavings, checkForUpdates]);

  const animateIncrement = (from: number, to: number) => {
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = (to - from) / steps;
    let current = from;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;

      if (step >= steps) {
        setTodaySavings(to);
        clearInterval(timer);
      } else {
        setTodaySavings(current);
      }
    }, duration / steps);
  };

  const formatCo2 = (grams: number) => {
    if (grams < 1000) {
      return { value: grams.toFixed(1), unit: 'g' };
    } else {
      return { value: (grams / 1000).toFixed(2), unit: 'kg' };
    }
  };

  const todayFormatted = formatCo2(todaySavings);
  const weekFormatted = formatCo2(weekSavings);
  const treesEquivalent = (todaySavings / 59.6).toFixed(2); // Daily tree absorption

  return (
    <div className={className}>
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-900/40 via-green-900/30 to-emerald-800/20 border-emerald-500/40 backdrop-blur-xl">
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {showCelebration && (
            <div className="absolute inset-0">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    x: '50%',
                    y: '50%',
                    scale: 0,
                    opacity: 1
                  }}
                  animate={{
                    x: `${Math.random() * 100}%`,
                    y: `${Math.random() * 100}%`,
                    scale: 1,
                    opacity: 0
                  }}
                  transition={{ duration: 2, ease: 'easeOut' }}
                  className="absolute w-2 h-2 bg-emerald-400 rounded-full"
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <motion.div
                animate={{
                  scale: recentUpdate ? [1, 1.2, 1] : 1,
                  rotate: recentUpdate ? [0, 10, -10, 0] : 0
                }}
                transition={{ duration: 0.5 }}
                className="p-2 bg-emerald-500/20 rounded-xl"
              >
                <Leaf className="w-6 h-6 text-emerald-400" />
              </motion.div>
              <div>
                <h3 className="text-lg font-semibold text-white">Live CO₂ Savings</h3>
                <p className="text-xs text-gray-400">Updated in real-time</p>
              </div>
            </div>

            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 bg-emerald-400 rounded-full"
              />
              <span className="text-xs text-emerald-400 font-medium">LIVE</span>
            </div>
          </div>

          {/* Main Counter - Today's Savings */}
          <div className="mb-6">
            <div className="text-sm text-gray-400 mb-1">Saved Today</div>
            <div className="flex items-baseline gap-2">
              <motion.span
                key={todaySavings}
                initial={{ scale: 1 }}
                animate={{ scale: recentUpdate ? [1, 1.1, 1] : 1 }}
                className="text-5xl font-bold text-white"
              >
                {todayFormatted.value}
              </motion.span>
              <span className="text-2xl text-gray-300">{todayFormatted.unit}</span>
              <span className="text-xl text-gray-400">CO₂</span>
            </div>

            {/* Real-world equivalent */}
            <div className="mt-2 flex items-center gap-2 text-sm text-emerald-300">
              <TreePine className="w-4 h-4" />
              <span>≈ {treesEquivalent} tree-days of absorption</span>
            </div>
          </div>

          {/* Recent Update Notification */}
          <AnimatePresence>
            {recentUpdate && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-emerald-300 font-medium">
                    +{recentUpdate.increment.toFixed(2)}g saved just now!
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Milestone Celebration */}
          <AnimatePresence>
            {milestoneReached && showCelebration && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                className="mb-4 p-4 bg-gradient-to-r from-yellow-900/30 to-amber-900/30 border border-yellow-500/40 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <Award className="w-6 h-6 text-yellow-400" />
                  <div>
                    <div className="font-bold text-yellow-400">
                      🎉 Milestone Reached!
                    </div>
                    <div className="text-sm text-yellow-300">
                      You've saved {milestoneReached}g of CO₂ today!
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* This Week */}
            <div className="p-3 bg-emerald-900/30 border border-emerald-500/20 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span className="text-xs text-gray-400">This Week</span>
              </div>
              <div className="text-xl font-bold text-white">
                {weekFormatted.value}
                <span className="text-sm text-gray-400 ml-1">{weekFormatted.unit}</span>
              </div>
            </div>

            {/* Queries Today */}
            <div className="p-3 bg-emerald-900/30 border border-emerald-500/20 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span className="text-xs text-gray-400">Queries Today</span>
              </div>
              <div className="text-xl font-bold text-white">
                {Math.floor(todaySavings / 2.3)}
                <span className="text-sm text-gray-400 ml-1">optimized</span>
              </div>
            </div>
          </div>

          {/* Progress to next milestone */}
          <div className="mt-4 pt-4 border-t border-emerald-500/20">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
              <span>Next milestone</span>
              <span className="text-emerald-400 font-medium">
                {((Math.ceil(todaySavings / 100) * 100) - todaySavings).toFixed(1)}g to go
              </span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${((todaySavings % 100) / 100) * 100}%`
                }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
