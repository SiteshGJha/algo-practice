function maxArea (heights: number[]): number {
  let left: number = 0; let right: number = heights.length - 1
  let currentMax: number = 0

  while (left < right) {
    const width: number = right - left
    const height: number = Math.min(heights[left], heights[right])
    const currentArea: number = width * height

    currentMax = Math.max(currentMax, currentArea)

    if (heights[left] < heights[right]) {
      left++
    } else {
      right--
    }
  }

  return currentMax
}

// const heights = [3, 4, 1, 2, 2, 4, 1, 3, 2]
const heights = [1, 2, 1]
console.log(maxArea(heights))
