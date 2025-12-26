'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Activity, Wifi, WifiOff } from 'lucide-react';
import { checkHealth } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';

export function StatusIndicator() {
  const [status, setStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const checkStatus = async () => {
    try {
      await checkHealth();
      setStatus('online');
      setLastCheck(new Date());
    } catch {
      setStatus('offline');
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <Card hover={false}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-neutral-400" />
            <CardTitle>Backend Status</CardTitle>
          </div>
          {status === 'online' && (
            <Badge variant="success">
              <Wifi className="w-3 h-3 mr-1" />
              Online
            </Badge>
          )}
          {status === 'offline' && (
            <Badge variant="error">
              <WifiOff className="w-3 h-3 mr-1" />
              Offline
            </Badge>
          )}
          {status === 'checking' && (
            <Badge variant="default">Checking...</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500 font-thin">Endpoint</span>
            <span className="text-neutral-300 font-thin">
              {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787'}
            </span>
          </div>
          {lastCheck && (
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500 font-thin">Last checked</span>
              <span className="text-neutral-300 font-thin">
                {formatDistanceToNow(lastCheck, { addSuffix: true })}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
