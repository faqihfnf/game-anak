let context: AudioContext | null = null;

/** Browsers keep the context suspended until a touch, so call this from input handlers too. */
export function audioContext(): AudioContext | null {
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume().catch(() => {});
    return context;
  } catch {
    return null;
  }
}

/** False until the first touch or key press on the page. */
export const mayPlay = (): boolean => navigator.userActivation?.hasBeenActive ?? true;
