# my_list = []

# my_list.append(10)
# my_list.append(20)
# my_list.append(30)

# print(my_list)

# print(my_list[1])

# my_list[1] = 25
# print(my_list)

# my_list.insert(1, 15)
# print(my_list)

# my_list.remove(25)
# print(my_list)


# last_element = my_list.pop()
# print(last_element)
# print(my_list)

# if 10 in my_list:
#     print("10 is in the list")

# for item in my_list:
#     print(item)

# print(len(my_list))

# my_list.reverse()
# print(my_list)

# my_list.sort()
# print(my_list)

# my_list.clear()
# print(my_list)

# my_list.extend([40, 50, 60])
# print(my_list)

# my_list.count(40)


# numbers = [5, 3, 8, 1, 4]
# numbers.sort()
# print(numbers)


# sorted_numbers = sorted(numbers, reverse=True)
# print(sorted_numbers)
# print(numbers)

# squares = [x**2 for x in range(1, 6)]
# print(squares)

tasks = [
    "Watch course introduction video",
    "Fork the course GitHub repository to my own GitHub account",
    "Spin up a GitHub CodeSpace for the forked repository",
    "Start working through Chapter 2",
]

print(tasks)

for idx, task in enumerate(tasks, start=1):
    print(f"{idx}. {task}")
