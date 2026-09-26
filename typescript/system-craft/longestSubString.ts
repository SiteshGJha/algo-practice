//   s = a b c a b c b b

function lengthOfLongestSubstring (s: string): number {
  const seen = new Map<string, number>()
  let L = 0
  let best = 0
  for (let R = 0; R < s.length; R++) {
    if (seen.has(s[R]) && seen.get(s[R])! >= L) {
      L = seen.get(s[R])! + 1
    }
    seen.set(s[R], R)
    best = Math.max(best, R - L + 1)
    console.log(seen)
    console.log(best)
  }

  return best
}

console.log(lengthOfLongestSubstring('abcabcbb'))
