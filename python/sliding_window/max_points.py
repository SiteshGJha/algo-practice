cards = [2, 11, 4, 5, 3, 9, 2]
k = 3

# total - k == end - start + 1


def max_score(nums, k):
    total = sum(cards)
    print(total)

    max_points = 0
    state = 0
    start = 0

    for end in range(len(nums)):
        state += nums[end]

        if end - start + 1 == len(cards) - k:
            max_points = max(total - state, max_points)
            state -= nums[start]
            start += 1

    return max_points


# def max_score(cards, k):
#     total = sum(cards)

#     if k == len(cards):
#         return total

#     state = 0
#     max_points = 0
#     start = 0

#     for end in range(len(cards)):
#         state += cards[end]

#         if end - start + 1 == len(cards) - k:
#             max_points = max(total - state, max_points)
#             state -= cards[start]
#             start += 1

#     return max_points


print(max_score(cards, k))
