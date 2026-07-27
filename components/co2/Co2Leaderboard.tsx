'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
  Leaf,
  Crown,
  Star,
  ChevronUp,
  ChevronDown,
  Users,
  User
} from 'lucide-react';
import { Co2LeaderboardEntry } from '@/lib/types/co2.types';
import Image from 'next/image';

interface Co2LeaderboardProps {
  organizationId: string;
  limit?: number;
  period?: 'weekly' | 'monthly';
  showCurrentUser?: boolean;
  className?: string;
}

export function Co2Leaderboard({
  organizationId,
  limit = 10,
  period = 'monthly',
  showCurrentUser = true,
  className = ''
}: Co2LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<Co2LeaderboardEntry[]>([]);
  const [currentUserPosition, setCurrentUserPosition] = useState<Co2LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/co2/leaderboard?orgId=${organizationId}&limit=${limit}&period=${period}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }

      const data = await response.json();
      setLeaderboard(data.leaderboard || []);
      setCurrentUserPosition(data.currentUserPosition);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  }, [organizationId, limit, period]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-400" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-300" />;
      case 3:
        return <Medal className="w-5 h-5 text-orange-400" />;
      default:
        return null;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-900/30 to-yellow-800/30 border-yellow-500/30';
      case 2:
        return 'bg-gradient-to-r from-gray-800/30 to-gray-700/30 border-gray-500/30';
      case 3:
        return 'bg-gradient-to-r from-orange-900/30 to-orange-800/30 border-orange-500/30';
      default:
        return 'bg-gray-800/30 border-gray-700';
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <ChevronUp className="w-4 h-4 text-red-400" />;
      case 'down':
        return <ChevronDown className="w-4 h-4 text-green-400" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const formatCo2 = (grams: number) => {
    if (grams < 1000) {
      return `${grams.toFixed(1)}g`;
    } else if (grams < 1000000) {
      return `${(grams / 1000).toFixed(2)}kg`;
    } else {
      return `${(grams / 1000000).toFixed(2)}t`;
    }
  };

  if (loading) {
    return (
      <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-48 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || leaderboard.length === 0) {
    return (
      <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
        <div className="text-center text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>{error || 'No leaderboard data available'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <h3 className="text-lg font-semibold text-white">Green Champions</h3>
        </div>
        <span className="text-sm text-gray-400 capitalize">{period} Rankings</span>
      </div>

      {/* Leaderboard List */}
      <div className="space-y-2">
        {leaderboard.map((entry, index) => {
          const isCurrentUser = currentUserPosition && entry.userId === currentUserPosition.userId;

          return (
            <div
              key={entry.userId}
              className={`
                relative p-3 rounded-xl border transition-all duration-200
                ${getRankStyle(entry.rank)}
                ${isCurrentUser ? 'ring-2 ring-indigo-500' : ''}
                hover:scale-[1.02] hover:shadow-lg
              `}
            >
              <div className="flex items-center gap-3">
                {/* Rank */}
                <div className="flex-shrink-0 w-10 flex items-center justify-center">
                  {getRankIcon(entry.rank) || (
                    <span className="text-lg font-bold text-gray-400">
                      {entry.rank}
                    </span>
                  )}
                </div>

                {/* User Avatar */}
                <div className="flex-shrink-0">
                  {entry.userImage ? (
                    <Image
                      src={entry.userImage}
                      alt={entry.userName}
                      width={40}
                      height={40}
                      className="rounded-full border-2 border-gray-600"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* User Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">
                      {entry.userName}
                    </span>
                    {isCurrentUser && (
                      <span className="px-2 py-0.5 text-xs bg-indigo-500/20 text-indigo-400 rounded-full">
                        You
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>{entry.queryCount} queries</span>
                    <span>•</span>
                    <span>{formatCo2(entry.avgCo2PerQuery)}/query</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-3">
                  {/* Trend */}
                  <div className="flex items-center gap-1">
                    {getTrendIcon(entry.trend)}
                    <span className={`text-xs ${
                      entry.trend === 'down' ? 'text-green-400' :
                      entry.trend === 'up' ? 'text-red-400' :
                      'text-gray-400'
                    }`}>
                      {Math.abs(entry.changePercent).toFixed(0)}%
                    </span>
                  </div>

                  {/* Total CO2 */}
                  <div className="text-right">
                    <div className="text-sm font-bold text-white">
                      {formatCo2(entry.totalCo2Grams)}
                    </div>
                    <div className="text-xs text-gray-400">CO₂</div>
                  </div>
                </div>
              </div>

              {/* Achievement badges for top 3 */}
              {entry.rank <= 3 && (
                <div className="absolute -top-2 -right-2">
                  <div className={`
                    w-6 h-6 rounded-full flex items-center justify-center
                    ${entry.rank === 1 ? 'bg-yellow-500' :
                      entry.rank === 2 ? 'bg-gray-400' :
                      'bg-orange-500'}
                  `}>
                    <Star className="w-3 h-3 text-white" />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Current User Position (if not in top list) */}
        {showCurrentUser && currentUserPosition &&
         !leaderboard.find(e => e.userId === currentUserPosition.userId) && (
          <>
            <div className="flex items-center gap-2 py-2">
              <div className="flex-1 border-t border-gray-700"></div>
              <span className="text-xs text-gray-500">Your Position</span>
              <div className="flex-1 border-t border-gray-700"></div>
            </div>

            <div className="relative p-3 rounded-xl border bg-indigo-900/20 border-indigo-500/30 ring-2 ring-indigo-500">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 flex items-center justify-center">
                  <span className="text-lg font-bold text-indigo-400">
                    {currentUserPosition.rank}
                  </span>
                </div>

                <div className="flex-shrink-0">
                  {currentUserPosition.userImage ? (
                    <Image
                      src={currentUserPosition.userImage}
                      alt={currentUserPosition.userName}
                      width={40}
                      height={40}
                      className="rounded-full border-2 border-indigo-500"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-900 flex items-center justify-center">
                      <User className="w-5 h-5 text-indigo-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">
                      {currentUserPosition.userName}
                    </span>
                    <span className="px-2 py-0.5 text-xs bg-indigo-500/20 text-indigo-400 rounded-full">
                      You
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">
                    Keep going! You're making a difference!
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-bold text-white">
                    {formatCo2(currentUserPosition.totalCo2Grams)}
                  </div>
                  <div className="text-xs text-gray-400">CO₂</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer Stats */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-xs text-gray-400 mb-1">Greenest User</div>
            <div className="flex items-center justify-center gap-1">
              <Leaf className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium text-white">
                {formatCo2(leaderboard[0]?.totalCo2Grams || 0)}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400 mb-1">Org Average</div>
            <div className="text-sm font-medium text-white">
              {formatCo2(
                leaderboard.reduce((sum, e) => sum + e.totalCo2Grams, 0) / leaderboard.length
              )}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400 mb-1">Total Saved</div>
            <div className="flex items-center justify-center gap-1">
              <TrendingDown className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium text-green-400">
                {formatCo2(
                  leaderboard.reduce((sum, e) => sum + (e.totalCo2Grams * 0.2), 0)
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}