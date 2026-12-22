"use client";

import { useEffect, useRef, useState } from "react";
import { landingMessages } from "../messages";

export function useClipboard(value: string) {
  const [isCopied, setIsCopied] = useState(false);
  const [hasError, setHasError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      setHasError(false);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setIsCopied(false), 2500);
    } catch {
      setHasError(true);
    }
  }

  return {
    handleCopy,
    feedback: hasError
      ? landingMessages.install.failed
      : isCopied
        ? landingMessages.install.copied
        : "",
    isCopied,
  };
}
