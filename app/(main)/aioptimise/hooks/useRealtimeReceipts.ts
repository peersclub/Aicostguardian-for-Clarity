// Smart hook that uses Pusher in production and Socket.IO in development
'use client'

import { useMemo } from 'react';
import { useMessageReceipts } from './useMessageReceipts';
import { usePusherReceipts } from './usePusherReceipts';

interface UseRealtimeReceiptsOptions {
  onNewMessage?: (message: any) => void;
}

export const useRealtimeReceipts = (threadId: string | null, options?: UseRealtimeReceiptsOptions) => {
  // Always call both hooks (React Rules of Hooks)
  const socketReceipts = useMessageReceipts(threadId);
  const pusherReceipts = usePusherReceipts(threadId, options);

  // Determine which implementation to use (memoized)
  const usePusher = useMemo(() => {
    if (typeof window === 'undefined') return false;

    const isPusherConfigured = !!process.env.NEXT_PUBLIC_PUSHER_KEY;
    const isVercelProduction =
      process.env.NODE_ENV === 'production' ||
      process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' ||
      window.location.hostname.includes('.vercel.app') ||
      window.location.hostname.includes('aicostguardian.com');

    return isPusherConfigured || isVercelProduction;
  }, []);

  // Return appropriate implementation
  // The infinite loop was caused by inline array creation in JSX, not this!
  return usePusher ? pusherReceipts : socketReceipts;
};