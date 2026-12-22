'use client';

import type { ReactNode } from 'react';
import { commonMessages } from '@/config/messages';
import { useClipboard } from '@/hooks/use-clipboard';
import { cn } from '@/lib/cn';

interface CopyButtonProps {
  text: string;
  children: ReactNode;
  variant?: 'primary' | 'quiet';
  className?: string;
}

const { copied, copyBlocked } = commonMessages.actions;

export function CopyButton({ text, children, variant = 'primary', className }: CopyButtonProps) {
  const { status, copy } = useClipboard();
  const handleClick = () => copy(text);

  return (
    <button type="button" className={cn('btn', `btn--${variant}`, className)} onClick={handleClick}>
      <span aria-live="polite">
        {status === 'copied' ? copied : status === 'blocked' ? copyBlocked : children}
      </span>
    </button>
  );
}
