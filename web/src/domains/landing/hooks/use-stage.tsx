'use client';

import { createContext, use, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { Scene } from '../scenes';

interface Stage {
  /** Time of the last activity change. The background sends a wave when it moves. */
  pulse: RefObject<number>;
  /** A gallery presence the visitor asked to see in the hero. */
  request: { id: number; scene: Scene } | null;
  previewScene: (scene: Scene) => void;
}

const StageContext = createContext<Stage | null>(null);

export function StageProvider({ children }: { children: ReactNode }) {
  const pulse = useRef(-Infinity);
  const [request, setRequest] = useState<Stage['request']>(null);
  const previewScene = (scene: Scene) => setRequest(last => ({ id: (last?.id ?? 0) + 1, scene }));

  return <StageContext value={{ pulse, request, previewScene }}>{children}</StageContext>;
}

export function useStage(): Stage {
  const stage = use(StageContext);
  if (!stage) throw new Error('useStage needs a StageProvider');
  return stage;
}
