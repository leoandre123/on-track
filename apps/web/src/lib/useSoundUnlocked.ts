import { useEffect, useState } from "react";

export function useSoundUnlocked() {
  const [unlocked, setUnlocked] = useState(canPlaySound);

  useEffect(() => {
    if (unlocked) return;
    const unlock = () => {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setUnlocked(true);
    };

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [unlocked]);

  return unlocked;
}

function canPlaySound(): boolean {
  const policy = (navigator as any).getAutoplayPolicy?.("mediaelement");
  if (policy) return policy === "allowed";

  if (navigator.userActivation?.hasBeenActive) return true; // the user has already clicked on the page

  const ctx = new AudioContext();
  const ok = ctx.state === "running";
  ctx.close();
  return ok;
}
