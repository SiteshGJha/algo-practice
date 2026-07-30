# Sum of first n natural numbers = (n * (n+1)) / 2

# For example: n = 5
# Sum = (5 * (5 + 1)) / 2 = (5 * 6) / 2 = 30 / 2 = 15


def find_sum(n):
    return n * (n + 1) // 2


if __name__ == "__main__":
    print(find_sum(5))
