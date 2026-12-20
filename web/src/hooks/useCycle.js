import { useEffect, useState } from "react";

// Steps through 0..length-1 every `ms`, unless the user prefers reduced motion.
export function useCycle(length, ms) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(id);
  }, [length, ms]);
  return index;
}
