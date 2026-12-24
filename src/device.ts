const device = navigator as Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

export function useStaticScenes() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ||
    device.connection?.saveData === true || (device.deviceMemory ?? Infinity) <= 2
}

export function isCompactDevice() {
  return matchMedia('(max-width: 900px), (pointer: coarse)').matches ||
    (device.deviceMemory ?? Infinity) <= 4 || (device.hardwareConcurrency || Infinity) <= 4
}
