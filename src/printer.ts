import { defaults, type Settings } from "./sheet";

const key = "printer";
// Millimeters, in half-millimeter steps from -5 to 5.
export const offsets = Array.from({ length: 21 }, (_, i) => i / 2 - 5);

function adjustments(stored: Partial<Record<string, unknown>> | null) {
  const offset = (value: unknown) =>
    offsets.find((allowed) => allowed === value) ?? 0;
  return {
    rotate: stored?.rotate === true,
    offsetX: offset(stored?.offsetX),
    offsetY: offset(stored?.offsetY),
  };
}

// Only printer adjustments persist. Addresses must never be stored.
export function loadPrinter() {
  try {
    return adjustments(JSON.parse(localStorage.getItem(key) ?? "null"));
  } catch {
    return adjustments(defaults);
  }
}

export function savePrinter(settings: Settings) {
  const value = JSON.stringify(adjustments(settings));
  try {
    if (value === JSON.stringify(adjustments(defaults)))
      localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Printing works without remembered adjustments when storage is blocked.
  }
}
