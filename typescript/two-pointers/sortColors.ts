function sortColors (nums: number[]): number[] {
  let left = 0; let right = nums.length - 1
  let i = 0

  while (i <= right) {
    if (nums[i] === 0) {
      [nums[i], nums[left]] = [nums[left], nums[i]]
      left++
      i++
    } else if (nums[i] === 2) {
      [nums[i], nums[right]] = [nums[right], nums[i]]
      right--
    } else {
      i++
    }
    console.log(nums, left, right, i)
  }
  return nums
}

const numb = [2, 1, 2, 0, 1, 0, 1, 0, 1]
console.log(sortColors(numb))
