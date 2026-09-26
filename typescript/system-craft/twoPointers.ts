// INPUT (sorted):  [1, 3, 4, 6, 8, 11]     target = 10
// 1+11 = 12 > 10 -> R--
// 1+8 = 9 < 10 -> L++
// 3+8 = 11 > 10 -> R--
// 3+6 = 9 < 10 -> L++
// 4+6 = 10 return index (4,6)

// Self Try
// function twoPointers (nums: number[], target: number): number[] {
//   const start: number = 0
//   const end: number = num.length - 1
//   const match: number[] = []

//   for (let i = 0; i <= end; i++) {

//   }
// }

// function twoSumSorted (nums: number[], target: number): [number, number] {
//   let L = 0
//   let R = nums.length - 1

//   while (L < R) {
//     const sum = nums[L] + nums[R]
//     if (sum === target) return [L, R]
//     sum < target ? L++ : R--
//   }

//   return null
// }

// console.log(twoSumSorted([1, 3, 4, 6, 8, 11], 25))

function twoSumSorted (nums: number[], target: number): [number, number] | null {
  let L = 0
  let R = nums.length - 1

  while (L < R) {
    const sum = nums[L] + nums[R]
    if (sum === target) return [L, R]
    sum < target ? L++ : R--
  }

  return null
}

console.log(twoSumSorted([1, 3, 4, 6, 8, 11], 10))
