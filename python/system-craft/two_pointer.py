# Self Try
# def sum_sorted_number(nums, target):
#     L=0
#     R=len(nums) - 1

#     while(L < R):
#         sum = nums[L] + nums[R]
#         if sum == target:
#             return [L, R]
#         sum < target ? L++ : R--

#     return null


# print(sum_sorted_number([1, 3, 4, 6, 8, 11], 10))


# def two_sum_sorted(nums, target):
#     L, R = 0, len(nums) - 1
#     while L < R:
#         sum = nums[L] + nums[R]
#         if sum == target:
#             return [L, R]
#         if sum < target:
#             L + 1
#         else:
#             R -= 1
#     return None


# print(two_sum_sorted([1, 3, 4, 6, 8, 11], 10))


def two_sum_sorted(nums, target):
    L, R = 0, len(nums) - 1
    while L < R:
        s = nums[L] + nums[R]
        if s == target:
            return (L, R)
        if s < target:
            L += 1
        else:
            R -= 1
    return None


print(two_sum_sorted([1, 3, 4, 6, 8, 11], 10))  # (2, 3)
