function twoSumns (nums: number[], target: number): boolean {
  let left = 0; let right = nums.length - 1

  while (left < right) {
    const currentSum = nums[left] + nums[right]
    if (currentSum === target) { return true }

    if (currentSum < target) {
      left++
    } else {
      right--
    }
  }

  return false
}

const nums = [1, 3, 4, 6, 8, 10, 13]
const target = 13

console.log(twoSumns(nums, target))
