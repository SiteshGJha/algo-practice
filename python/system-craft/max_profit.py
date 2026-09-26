# input [7,1,5,3,6,4] output: 5


def max_profit(prices) -> int:
    l, r = 0, 1
    maxProfit = 0

    while r < len(prices):
        if prices[l] < prices[r]:
            profit = prices[r] - prices[l]
            maxProfit = max(maxProfit, profit)
        else:
            l = r

        r += 1

        print(maxProfit)

    return maxProfit


print(max_profit([7, 1, 5, 3, 6, 4]))
