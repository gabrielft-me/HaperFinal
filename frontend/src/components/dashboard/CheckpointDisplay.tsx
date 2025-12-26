'use client';

import { useEffect, useState } from 'react';
import { getCheckpoints, CheckpointRow } from '@/lib/api';
import { Clock, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

interface CheckpointDisplayProps {
  workerName?: string;
  show: boolean;
}

export function CheckpointDisplay({ workerName = 'canonizer-v1', show }: CheckpointDisplayProps) {
  const [checkpoints, setCheckpoints] = useState<CheckpointRow[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCheckpoints = async () => {
    setLoading(true);
    try {
      const data = await getCheckpoints(workerName);
      setCheckpoints(data);
    } catch (error) {
      console.error('Failed to fetch checkpoints:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) {
      fetchCheckpoints();
    }
  }, [show, workerName]);

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="mt-4 space-y-2"
      >
        <div className="flex items-center gap-2 mb-3">
          <Database className="w-4 h-4 text-neutral-500" />
          <h4 className="text-xs font-thin text-neutral-500 uppercase tracking-wider">
            Last Checkpoints
          </h4>
        </div>

        {loading ? (
          <div className="text-xs text-neutral-600 font-thin">Loading...</div>
        ) : checkpoints.length === 0 ? (
          <div className="text-xs text-neutral-600 font-thin">No checkpoints found</div>
        ) : (
          <div className="space-y-2">
            {checkpoints.map((checkpoint, index) => (
              <motion.div
                key={checkpoint.source_table}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="
                  bg-neutral-900/30
                  border border-neutral-800/50
                  rounded-md
                  p-3
                  flex items-start justify-between
                  hover:border-neutral-700/50
                  transition-colors
                "
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-neutral-300">
                      {checkpoint.source_table}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs text-neutral-500 font-thin">
                      <span className="text-neutral-600">Timestamp:</span>{' '}
                      <span className="text-neutral-400 font-mono">
                        {new Date(checkpoint.cursor_ts).toLocaleString('en-US', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-500 font-thin">
                      <span className="text-neutral-600">ID:</span>{' '}
                      <span className="text-neutral-400 font-mono">{checkpoint.cursor_id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs text-neutral-600">
                  <Clock className="w-3 h-3" />
                  <span className="font-thin">
                    {formatDistanceToNow(new Date(checkpoint.updated_at), { addSuffix: true })}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
