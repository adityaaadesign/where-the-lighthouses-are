"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { disable, enable, play, teardown, type Cue } from "@/lib/sound";

type SoundApi = {
  on: boolean;
  toggle: () => void;
  cue: (c: Cue, pitch?: number) => void;
};

const SoundContext = createContext<SoundApi>({
  on: false,
  toggle: () => {},
  cue: () => {},
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [on, setOn] = useState(false);

  useEffect(() => () => teardown(), []);

  const toggle = useCallback(() => {
    setOn((prev) => {
      if (prev) {
        disable();
        return false;
      }
      return enable();
    });
  }, []);

  const cue = useCallback((c: Cue, pitch = 1) => play(c, pitch), []);

  return (
    <SoundContext.Provider value={{ on, toggle, cue }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}

/** The bottom-left control, as on the reference. */
export function SoundToggle({ className }: { className?: string }) {
  const { on, toggle } = useSound();
  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      className={cn(
        "flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-foreground",
        className
      )}
    >
      <span className="flex h-3 items-end gap-[2px]">
        {[0.4, 1, 0.65].map((h, i) => (
          <span
            key={i}
            className="w-px bg-current transition-all duration-300"
            style={{ height: on ? `${h * 12}px` : "3px" }}
          />
        ))}
      </span>
      Sound: {on ? "On" : "Off"}
    </button>
  );
}
