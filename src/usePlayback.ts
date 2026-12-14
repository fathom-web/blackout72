import { createTimer } from "animejs";
import { useEffect, useRef, useState } from "react";

export function useMedia(query: string) {
  const [matches, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => set(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

// The timer drives a single continuous position. Only whole hours reach storage.
export function usePlayback(
  initial: number,
  max: number,
  save?: (n: number) => void,
) {
  const [position, setPosition] = useState(initial);
  const cursor = useRef(initial);
  const [playing, play] = useState(false);
  const [speed, rate] = useState(1);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const move = (t: number) => {
    if (Math.floor(t) !== Math.floor(cursor.current)) save?.(Math.floor(t));
    cursor.current = t;
    setPosition(t);
  };
  useEffect(() => {
    if (!playing) return;
    const from = cursor.current;
    const duration = ((max - from) * 1250) / speed;
    const hide = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", hide);
    const timer = createTimer({
      duration,
      frameRate: 30,
      onUpdate: (timer) => {
        const t = Math.min(max, from + (timer.currentTime * speed) / 1250);
        if (!reduced || Math.floor(t) !== Math.floor(cursor.current)) move(t);
        else cursor.current = t;
      },
      onComplete: () => {
        move(max);
        play(false);
      },
    });
    return () => {
      timer.cancel();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [playing, speed, max, reduced]);
  return {
    position: reduced ? Math.floor(position) : position,
    playing,
    speed,
    rate,
    reduced,
    pause: () => play(false),
    start: () => {
      if (position >= max) move(0);
      play(true);
    },
    seek: (t: number) => {
      play(false);
      move(t);
    },
  };
}
