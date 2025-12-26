'use client';

import { useQuery } from '@tanstack/react-query';
import { getQuickStats, getSystemStats } from '@/lib/api';

/**
 * Hook to fetch quick statistics
 * Refreshes every 30 seconds
 */
export function useQuickStats() {
  return useQuery({
    queryKey: ['stats', 'quick'],
    queryFn: getQuickStats,
    refetchInterval: 30000, // 30 seconds
    staleTime: 20000, // 20 seconds
  });
}

/**
 * Hook to fetch detailed system statistics
 * Refreshes every 60 seconds
 */
export function useSystemStats() {
  return useQuery({
    queryKey: ['stats', 'system'],
    queryFn: getSystemStats,
    refetchInterval: 60000, // 60 seconds
    staleTime: 45000, // 45 seconds
  });
}
