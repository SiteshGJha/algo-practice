def two_sum(nums, target):
    left, right = 0, len(nums) - 1

    while left < right:
        current_sum = nums[left] + nums[right]
        if current_sum == target:
            return True

        if current_sum < target:
            left += 1
        else:
            right -= 1

    return False


nums = [1, 3, 4, 6, 8, 10, 13]
target = 6

print(two_sum(nums, target))
