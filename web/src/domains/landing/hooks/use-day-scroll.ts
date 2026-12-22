'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { DAY_END, dayMoments } from '../scenes';
import { useStage } from './use-stage';

/** Must match the media query that pins .day in landing.css. */
const PINNED =
  '(min-width: 1001px) and (min-height: 641px) and (max-height: 1499px) and (prefers-reduced-motion: no-preference)';

const LAST = dayMoments.length - 1;
/** Share of each moment that the clock spends close to its starting time. */
const LINGER = 0.72;
/** Where a jump lands inside a moment: just after it begins. */
const START = 0.12;

export const formatMinute = (minute: number) =>
  [minute / 60, minute % 60].map(part => String(Math.floor(part)).padStart(2, '0')).join(':');

function minuteAt(progress: number): number {
  const index = Math.min(LAST, Math.floor(progress * dayMoments.length));
  const within = Math.min(1, progress * dayMoments.length - index);
  const from = dayMoments[index].at;
  const until = dayMoments[index + 1]?.at ?? DAY_END + 1;
  const stay = Math.min(24, (until - from) * 0.6);
  const minute =
    within < LINGER
      ? from + (stay * within) / LINGER
      : from + stay + ((until - from - stay) * (within - LINGER)) / (1 - LINGER);
  return Math.min(minute, until - 1);
}

export function useDayScroll() {
  const { pulse } = useStage();
  const isPinned = useMediaQuery(PINNED);
  const sectionRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const [current, setCurrent] = useState({ index: 0, changes: 0 });

  // Runs on every scroll frame, so it writes to the DOM and only renders when the moment changes.
  const moveTo = useCallback(
    (progress: number) => {
      sectionRef.current?.style.setProperty('--progress', progress.toFixed(4));
      if (clockRef.current) clockRef.current.textContent = formatMinute(minuteAt(progress));
      if (pathRef.current && markerRef.current) {
        const point = pathRef.current.getPointAtLength(pathRef.current.getTotalLength() * progress);
        markerRef.current.setAttribute(
          'transform',
          `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${(progress * 360).toFixed(1)})`
        );
      }
      const index = Math.min(LAST, Math.floor(progress * dayMoments.length));
      setCurrent(last => {
        if (last.index === index) return last;
        pulse.current = performance.now();
        return { index, changes: last.changes + 1 };
      });
    },
    [pulse]
  );

  useEffect(() => {
    if (!isPinned) {
      moveTo(START / dayMoments.length);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = sectionRef.current?.getBoundingClientRect();
      if (!box) return;
      const travel = Math.max(1, box.height - window.innerHeight);
      moveTo(Math.min(1, Math.max(0, -box.top / travel)));
    };
    const handleScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isPinned, moveTo]);

  const goTo = (index: number) => {
    const box = sectionRef.current?.getBoundingClientRect();
    if (!isPinned || !box) {
      moveTo((index + START) / dayMoments.length);
      return;
    }
    const travel = box.height - window.innerHeight;
    window.scrollTo({
      top: window.scrollY + box.top + (travel * (index + START)) / dayMoments.length,
      behavior: 'smooth'
    });
  };

  return { ...current, goTo, sectionRef, clockRef, pathRef, markerRef };
}
