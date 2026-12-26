export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1
  const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 }
  for (let i = 0; i < 8; i++) f()
  const n = (k: number) => Math.floor(f() * k)
  return { n, of: <T,>(a: readonly T[]): T => a[n(a.length)]! }
}
