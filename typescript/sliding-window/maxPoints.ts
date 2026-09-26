const cards: number[] = [2, 11, 4, 5, 3, 9, 2]
const k: number = 3

// output: 17
/*
  Take the first 3 cards: valid
  Take the last 3 cards: valid
  Take the first card, then the last 2 cards: valid
  Take the first 2 cards, then the last card: valid
*/

// function maxPoint (nums: number[], k: number): number {
//   let maxSum: number = -Infinity
//   let windowSum: number = 0
//   const size: number = nums.length

//   windowSum = nums[0] + nums[1] + nums[2]
//   maxSum = Math.max(maxSum, windowSum)
//   console.log(maxSum)

//   windowSum = nums[0] + nums[size - 1] + nums[size - 2]
//   maxSum = Math.max(maxSum, windowSum)
//   console.log(maxSum)

//   windowSum = nums[0] + nums[1] + nums[size - 1]
//   maxSum = Math.max(maxSum, windowSum)
//   console.log(maxSum)

//   windowSum = nums[size - 1] + nums[size - 2] + nums[size - 3]
//   maxSum = Math.max(maxSum, windowSum)
//   console.log(maxSum)

//   return maxSum
// }

function maxScore (cards: number[], k: number): number {
  const total: number = cards.reduce((sum, card) => sum + card, 0)
  console.log(total)

  if (k === cards.length) {
    return total
  }

  let state: number = 0
  let maxPoints: number = 0
  let start: number = 0

  for (let end = 0; end < cards.length; end++) {
    state += cards[end]

    if (end - start + 1 === cards.length - k) {
      maxPoints = Math.max(total - state, maxPoints)
      state -= cards[start]
      start++
    }
  }

  return maxPoints
}

console.log(maxScore(cards, k))
