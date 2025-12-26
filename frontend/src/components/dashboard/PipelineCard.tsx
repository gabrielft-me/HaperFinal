'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Play, CheckCircle, XCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckpointDisplay } from './CheckpointDisplay';

interface PipelineCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onRun: () => Promise<{ success: boolean; message?: string; processed?: number }>;
  status?: 'idle' | 'running' | 'success' | 'error';
  showCheckpoints?: boolean;
  workerName?: string;
}

export function PipelineCard({
  title,
  description,
  icon,
  onRun,
  showCheckpoints = false,
  workerName = 'canonizer-v1'
}: PipelineCardProps) {
  const [status, setStatus] = useState<'idle' | 'running' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');
  const [processed, setProcessed] = useState<number>(0);

  const handleRun = async () => {
    setStatus('running');
    setMessage('');
    setProcessed(0);

    try {
      const result = await onRun();

      if (result.success) {
        setStatus('success');
        setMessage(result.message || 'Pipeline completed successfully');
        setProcessed(result.processed || 0);

        // Reset to idle after 5 seconds
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
          setProcessed(0);
        }, 5000);
      } else {
        setStatus('error');
        setMessage(result.message || 'Pipeline failed');
      }
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Unknown error occurred');
    }
  };

  const statusConfig = {
    idle: { badge: 'default', text: 'Ready', icon: <Clock className="w-3 h-3" /> },
    running: { badge: 'info', text: 'Running...', icon: <Clock className="w-3 h-3 animate-spin" /> },
    success: { badge: 'success', text: 'Success', icon: <CheckCircle className="w-3 h-3" /> },
    error: { badge: 'error', text: 'Failed', icon: <XCircle className="w-3 h-3" /> },
  } as const;

  return (
    <Card hover={false}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-neutral-400">
              {icon}
            </div>
            <CardTitle>{title}</CardTitle>
          </div>
          <Badge variant={statusConfig[status].badge as any}>
            <span className="flex items-center gap-1">
              {statusConfig[status].icon}
              {statusConfig[status].text}
            </span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-neutral-400 text-sm font-thin mb-4 leading-relaxed">
          {description}
        </p>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`
                mb-4 p-3 rounded-md text-sm font-thin border
                ${status === 'success' ? 'bg-green-900/10 border-green-800 text-green-400' : ''}
                ${status === 'error' ? 'bg-red-900/10 border-red-800 text-red-400' : ''}
              `}
            >
              {message}
              {processed > 0 && (
                <span className="block mt-1 text-xs opacity-75">
                  Processed: {processed} items
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <Button
          onClick={handleRun}
          loading={status === 'running'}
          disabled={status === 'running'}
          icon={<Play className="w-4 h-4" />}
          className="w-full"
        >
          Run Pipeline
        </Button>

        {/* Checkpoints display */}
        {showCheckpoints && (
          <CheckpointDisplay
            workerName={workerName}
            show={status === 'success' || status === 'idle'}
          />
        )}
      </CardContent>
    </Card>
  );
}
