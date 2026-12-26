import { createContext, useContext } from "react";
export const Settings = createContext({
  calm: false,
  mute: true,
  toggleMute: () => {},
  toggleCalm: () => {},
});
export const useSettings = () => useContext(Settings);
export const read = (k: string) => {
  try {
    return localStorage.getItem("pi." + k);
  } catch {
    return null;
  }
};
export const save = (k: string, v: string) => {
  try {
    localStorage.setItem("pi." + k, v);
  } catch {
    /* Memory-only if storage is disabled. */
  }
};
export const lowPower = () =>
  navigator.hardwareConcurrency <= 4 ||
  (navigator as Navigator & { deviceMemory?: number }).deviceMemory! <= 4 ||
  !!(navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection?.saveData;
export const touchDevice = () =>
  navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches;
