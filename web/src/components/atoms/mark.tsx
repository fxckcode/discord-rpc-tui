import { cn } from '@/lib/cn';

/** The RPCraft diamond. It also marks the current item across the site. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('mark', className)}>
      <path d="M12 3.2 20.8 12 12 20.8 3.2 12Z" />
    </svg>
  );
}
