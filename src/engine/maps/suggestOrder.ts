// `suggestOrder` — propose a better visit order for an itinerary, keeping
// fixed-time stops in their original position.
//
// A "fixed" stop is one with a boat time, a dinner reservation, a last
// bangka — moving it would break the plan. Everything else (a viewpoint, a
// coffee stop, lunch with no reservation) is a free stop and can be
// reordered to shorten the total drive.
//
// Algorithm:
//   * Split the list into fixed stops (positions locked) and free stops.
//   * For each "slot" between two fixed stops (or before the first / after
//     the last), try all permutations of the free stops that fall into that
//     slot — up to 6 free stops per slot (720 perms, fast). Above 6 we
//     fall back to nearest-neighbour from the slot's start anchor.
//
// Input `legs` is a function `(a, b) => seconds` so we can swap a straight-
// line estimate or real ORS cache values without changing the solver.

import type { Stop } from './types'

export interface OrderResult {
  order: Stop[]
  savedSeconds: number
}

type LegCost = (a: Stop, b: Stop) => number

function totalCost(stops: Stop[], legs: LegCost): number {
  let sum = 0
  for (let i = 1; i < stops.length; i++) {
    sum += legs(stops[i - 1]!, stops[i]!)
  }
  return sum
}

/** Enumerate permutations (array order independent). */
function* permutations<T>(arr: T[]): Generator<T[]> {
  if (arr.length <= 1) {
    yield arr.slice()
    return
  }
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1))
    for (const sub of permutations(rest)) {
      yield [arr[i]!, ...sub]
    }
  }
}

/** Best permutation of `free` between optional `anchorStart`/`anchorEnd`. */
function bestInSlot(
  free: Stop[],
  anchorStart: Stop | null,
  anchorEnd: Stop | null,
  legs: LegCost
): Stop[] {
  if (free.length === 0) return []
  if (free.length === 1) return free.slice()

  if (free.length <= 6) {
    let bestPerm: Stop[] = free.slice()
    let bestCost = Infinity
    for (const perm of permutations(free)) {
      let cost = 0
      const seq: Stop[] = []
      if (anchorStart) seq.push(anchorStart)
      seq.push(...perm)
      if (anchorEnd) seq.push(anchorEnd)
      cost = totalCost(seq, legs)
      if (cost < bestCost) {
        bestCost = cost
        bestPerm = perm
      }
    }
    return bestPerm
  }

  // Nearest-neighbour from the start anchor (or the first free stop if no
  // start anchor exists in this slot).
  const remaining = free.slice()
  const result: Stop[] = []
  let current: Stop = anchorStart ?? remaining.shift()!
  if (!anchorStart) result.push(current)

  while (remaining.length > 0) {
    let bestIdx = 0
    let bestCost = Infinity
    for (let i = 0; i < remaining.length; i++) {
      const c = legs(current, remaining[i]!)
      if (c < bestCost) {
        bestCost = c
        bestIdx = i
      }
    }
    current = remaining.splice(bestIdx, 1)[0]!
    result.push(current)
  }
  return result
}

export function suggestOrder(stops: Stop[], legs: LegCost): OrderResult {
  if (stops.length <= 2) {
    return { order: stops.slice(), savedSeconds: 0 }
  }

  const originalCost = totalCost(stops, legs)

  // Walk the list; when we hit a fixed stop, close the current slot.
  const slots: {
    anchorStart: Stop | null
    free: Stop[]
    anchorEnd: Stop | null
  }[] = []
  let currentFree: Stop[] = []
  let anchorStart: Stop | null = null

  for (const s of stops) {
    if (s.isFixed) {
      slots.push({ anchorStart, free: currentFree, anchorEnd: s })
      currentFree = []
      anchorStart = s
    } else {
      currentFree.push(s)
    }
  }
  slots.push({ anchorStart, free: currentFree, anchorEnd: null })

  // Reassemble: for each slot, insert the fixed start anchor first (except
  // for the very first slot, where anchorStart is null), then the solved
  // free stops. The final fixed stop is appended by the next slot's start.
  const rebuilt: Stop[] = []
  for (let i = 0; i < slots.length; i++) {
    const { anchorStart: a, free, anchorEnd: b } = slots[i]!
    if (i === 0 && a) rebuilt.push(a)
    if (i > 0 && a) rebuilt.push(a)
    const best = bestInSlot(free, a, b, legs)
    rebuilt.push(...best)
  }
  // The very last anchorEnd was never pushed (it's null on the final slot)
  // — but if the last fixed stop was the last stop of the input, it was
  // pushed as the anchorStart of the final slot above. Confirm invariant:
  if (rebuilt.length !== stops.length) {
    // Fall back to the original order rather than returning a corrupt list.
    return { order: stops.slice(), savedSeconds: 0 }
  }

  const newCost = totalCost(rebuilt, legs)
  const saved = Math.max(0, Math.round(originalCost - newCost))

  return { order: rebuilt, savedSeconds: saved }
}
