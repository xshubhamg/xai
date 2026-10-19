/** Small pure helpers shared across backend modules. */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function truncate(value: string, max: number): string {
  return value.slice(0, max)
}
