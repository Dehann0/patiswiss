"use client";

import { useEffect, useState } from "react";
import { TYPEWRITER_PLACEHOLDERS } from "@/types/menu";

export function useTypewriterPlaceholder(active: boolean) {
  const [displayText, setDisplayText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!active) return;

    const currentPhrase = TYPEWRITER_PLACEHOLDERS[phraseIndex];
    const timeout = window.setTimeout(
      () => {
        if (!isDeleting) {
          const nextText = currentPhrase.slice(0, charIndex + 1);
          setDisplayText(nextText);
          setCharIndex((prev) => prev + 1);

          if (nextText === currentPhrase) {
            window.setTimeout(() => setIsDeleting(true), 1400);
          }
        } else {
          const nextText = currentPhrase.slice(0, charIndex - 1);
          setDisplayText(nextText);
          setCharIndex((prev) => prev - 1);

          if (nextText.length === 0) {
            setIsDeleting(false);
            setPhraseIndex((prev) => (prev + 1) % TYPEWRITER_PLACEHOLDERS.length);
          }
        }
      },
      isDeleting ? 45 : 90,
    );

    return () => window.clearTimeout(timeout);
  }, [active, charIndex, isDeleting, phraseIndex]);

  return displayText;
}
