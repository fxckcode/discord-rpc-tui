'use client';

import { useEffect, useRef, useState } from 'react';

type ClipboardStatus = 'idle' | 'copied' | 'blocked';

export function useClipboard() {
  const [status, setStatus] = useState<ClipboardStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text: string) => {
    let next: ClipboardStatus = 'copied';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = 'blocked';
    }
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), 2000);
  };

  return { status, copy };
}
