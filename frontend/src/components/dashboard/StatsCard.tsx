'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, description }: StatsCardProps) {
  return (
    <Card hover={false}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-thin text-neutral-500 mb-1">
              {title}
            </p>
            <motion.p
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-3xl font-thin text-white mb-2"
            >
              {value}
            </motion.p>
            {trend && (
              <p className={`text-xs font-thin ${trend.isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {trend.isPositive ? '+' : ''}{trend.value}% from last run
              </p>
            )}
            {description && (
              <p className="text-xs font-thin text-neutral-600 mt-1">
                {description}
              </p>
            )}
          </div>
          <div className="p-3 bg-neutral-800/50 rounded-lg">
            <Icon className="w-6 h-6 text-neutral-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
