'use client';

import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{
    title: string;
    type: string;
    score: number;
  }>;
}

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div
        className={`
          flex-shrink-0 w-8 h-8 rounded-full
          flex items-center justify-center
          ${isUser
            ? 'bg-neutral-100 text-black'
            : 'bg-neutral-800 border border-neutral-700 text-white'
          }
        `}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Message Content */}
      <div className={`flex-1 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className={`
            max-w-[80%] rounded-2xl px-4 py-2.5
            ${isUser
              ? 'bg-neutral-100 text-black rounded-br-sm'
              : 'bg-neutral-900/50 border border-neutral-800 text-white rounded-bl-sm'
            }
          `}
        >
          <p className="text-sm font-thin leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>

          {/* Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-neutral-800 space-y-1">
              <p className="text-xs text-neutral-500 font-thin">Sources:</p>
              {message.sources.map((source, idx) => (
                <div
                  key={idx}
                  className="text-xs text-neutral-400 font-thin flex items-center gap-2"
                >
                  <span className="text-neutral-600">•</span>
                  <span className="text-neutral-500">{source.type}</span>
                  <span>-</span>
                  <span>{source.title}</span>
                  <span className="text-neutral-600">
                    ({(source.score * 100).toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Timestamp */}
        <span className="text-xs text-neutral-600 font-thin mt-1 px-1">
          {formatDistanceToNow(message.timestamp, { addSuffix: true })}
        </span>
      </div>
    </motion.div>
  );
}
