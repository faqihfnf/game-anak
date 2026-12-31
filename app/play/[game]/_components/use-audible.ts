import { useSyncExternalStore } from "react";
import type { SpeakItem } from "@/content/speech";
import { isAudible } from "@/lib/audio/plan";
import { hasClip, hasDeviceVoice, subscribeVoices } from "@/lib/audio/speak";
import { useSaved } from "@/lib/storage/use-saved";

/** Whether the child can hear these words on this device, with the current settings. */
export function useAudible(parts: SpeakItem[] | undefined): boolean {
  const deviceVoice = useSyncExternalStore(subscribeVoices, hasDeviceVoice, () => false);
  const sound = useSaved()?.settings.sound ?? true;
  return sound && isAudible(parts ?? [], { hasClip, hasDeviceVoice: deviceVoice });
}
