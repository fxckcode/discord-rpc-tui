'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { typeOut } from '../typing';
import { demoScenes, type Scene } from '../scenes';
import { useStage } from './use-stage';

/** typing → calling the tool → sent → showing in Discord */
type Phase = 'typing' | 'calling' | 'sent' | 'shown';

const FIRST_RUN_MS = 3200;
/** Past this scroll position the hero is out of sight, so the loop waits. */
const OUT_OF_SIGHT_PX = 1300;

export function useAgentDemo() {
  const { pulse, request } = useStage();
  const isReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [run, setRun] = useState({ id: 0, agent: 0, scene: demoScenes[0].scene });
  const [phase, setPhase] = useState<Phase>('shown');
  const [shown, setShown] = useState<{ scene: Scene; id: number }>({ scene: demoScenes[0].scene, id: 0 });
  const [seconds, setSeconds] = useState(0);

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const start = useCallback(
    (agent: number, scene: Scene) => {
      clear();
      const later = (action: () => void, ms: number) => timers.current.push(setTimeout(action, ms));
      const show = () => {
        setPhase('shown');
        setShown(last => ({ scene, id: last.id + 1 }));
        setSeconds(0);
      };
      setRun(last => ({ id: last.id + 1, agent, scene }));
      if (isReduced) return show();

      setPhase('typing');
      const typed = typeOut(scene.say).end + 450;
      later(() => setPhase('calling'), typed);
      later(() => {
        pulse.current = performance.now();
        setPhase('sent');
      }, typed + 1700);
      later(show, typed + 2400);
    },
    [clear, isReduced, pulse]
  );

  const next = useCallback(() => {
    const agent = (run.agent + 1) % demoScenes.length;
    start(agent, demoScenes[agent].scene);
  }, [run.agent, start]);

  // Autoplay: move on a while after each result, but only while the hero is in view.
  useEffect(() => {
    if (!isPlaying || isReduced || phase !== 'shown') return;
    let timer: ReturnType<typeof setTimeout>;
    const attempt = () => {
      if (window.scrollY > OUT_OF_SIGHT_PX || document.hidden) timer = setTimeout(attempt, 1500);
      else next();
    };
    timer = setTimeout(attempt, run.id === 0 ? FIRST_RUN_MS : 5400);
    return () => clearTimeout(timer);
  }, [isPlaying, isReduced, phase, next, run.id]);

  // A presence sent from the gallery takes over the demo.
  const handled = useRef(0);
  useEffect(() => {
    if (!request || request.id === handled.current) return;
    handled.current = request.id;
    setIsPlaying(false);
    start(run.agent, request.scene);
  }, [request, run.agent, start]);

  useEffect(() => {
    const tick = setInterval(() => !document.hidden && setSeconds(value => value + 1), 1000);
    return () => {
      clearInterval(tick);
      clear();
    };
  }, [clear]);

  return {
    run,
    phase,
    shown,
    seconds,
    agent: demoScenes[run.agent].agent,
    isPlaying: isPlaying && !isReduced,
    canPlay: !isReduced,
    handleToggle: () => {
      setIsPlaying(!isPlaying);
      if (!isPlaying) next();
    },
    handleNextAgent: () => {
      setIsPlaying(false);
      next();
    }
  };
}
