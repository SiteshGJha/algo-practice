# def get_max_sum_of_subarray_of_sizek(nums, k):
#     maxSum = -INFINITE
#     windowSum = 0
#     start = 0

#     for let end in nums:
#         maxSum += end

#         if end - start + k == maxSum:
#             windowSum +=


def max_subarray_sum(nums, k):
    max_sum = float("-inf")
    state = 0
    start = 0

    print(range(len(nums)))
    for end in range(len(nums)):
        print(end)
        state += nums[end]

        if end - start + 1 == k:
            max_sum = max(max_sum, state)
            state -= nums[start]
            start += 1

    return max_sum


nos = [2, 1, 5, 1, 3, 2]
k = 3
print(max_subarray_sum(nos, k))
