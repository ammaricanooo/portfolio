// Reference-counted scroll lock that coordinates body overflow and Lenis

interface LenisLike {
  stop?: () => void;
  start?: () => void;
}

function getLenis(): LenisLike | undefined {
  return (window as unknown as { lenis?: LenisLike }).lenis;
}

let lockCount = 0;

export function lockScroll(): void {
  if (typeof window === "undefined") return;
  lockCount += 1;
  if (lockCount === 1) {
    document.body.style.overflow = "hidden";
    getLenis()?.stop?.();
  }
}

export function unlockScroll(): void {
  if (typeof window === "undefined") return;
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = "";
    getLenis()?.start?.();
  }
}
