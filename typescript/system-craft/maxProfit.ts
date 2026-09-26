// # input [7,1,5,3,6,4] output: 5

function maxProfit (prices: number[]): number {
  let l = 0; let r = 1; let maxProfit = 0

  while (r < prices.length) {
    if (prices[l] < prices[r]) {
      const profit = prices[r] - prices[l]
      maxProfit = Math.max(maxProfit, profit)
    } else {
      l = r
    }

    r++
  }

  return maxProfit
}

console.log(maxProfit([7, 1, 5, 3, 6, 4]))
