// nums = [2, 1, 5, 1, 3, 2] // k = 3 //output = 9

// 2 + 1 + 5 = 8
// 1 + 5 + 1 = 7
// 5 + 1 + 3 = 9 // output
// 1 + 3 + 2 =  6

// strategy = minus left and append right
// 2 + 1 + 5 = 8
// 8 - 2 + 1 = 7
// 7 - 1 + 3 = 9
// 9 - 5 + 2 = 6

const nums: number[] = [2, 1, 5, 1, 3, 2]
const k: number = 3

// function maxSumoFSubarray (input: [number], k: number): number {
//   let maxSum = 0
//   let start = 0

//   for (let i = 0; i <= input.length; i++) {
//     if (i < k) {
//       maxSum += input[i]
//     }

//     if (i >= k) {
//       maxSum = maxSum - input[start] + input[i]
//       start += 1
//     }

//     console.log(maxSum)
//   }
//   return maxSum
// }

// console.log(maxSumoFSubarray(nums, k))

function maxSumoFSubarray (nums: number[], k: number): number {
  let maxSum: number = -Infinity
  let windowSum: number = 0
  let start: number = 0

  for (let end = 0; end < nums.length; end++) {
    windowSum += nums[end]

    if (end - start + 1 === k) {
      maxSum = Math.max(maxSum, windowSum)
      windowSum -= nums[start]
      start++
    }
  }
  return maxSum
}

console.log(maxSumoFSubarray(nums, k))
