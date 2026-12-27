import type { Transition } from "framer-motion";

export const SPRINGS = {
  snappy: { type: "spring", mass: 0.8, stiffness: 420, damping: 28 } satisfies Transition,
  velvet: { type: "spring", mass: 1.1, stiffness: 180, damping: 22 } satisfies Transition,
  bouncy: { type: "spring", mass: 0.9, stiffness: 320, damping: 16 } satisfies Transition,
  heavy: { type: "spring", mass: 1.8, stiffness: 140, damping: 24 } satisfies Transition,
};

export const ANIME_SPRINGS = {
  snappy: { mass: 0.8, stiffness: 420, damping: 28 },
  velvet: { mass: 1.1, stiffness: 180, damping: 22 },
  bouncy: { mass: 0.9, stiffness: 320, damping: 16 },
  heavy: { mass: 1.8, stiffness: 140, damping: 24 },
};
