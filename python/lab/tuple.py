my_tuple = ()
my_tuple = (10, 20, 30)
print(my_tuple)


print(my_tuple[1])

count_20 = my_tuple.count(20)
print(count_20)

index_30 = my_tuple.index(30)
print(index_30)

if 10 in my_tuple:
    print("10 is in the tuple")


for item in my_tuple:
    print(item)


tuple1 = (1, 2, 3)
tuple2 = (4, 5)

combined_tuple = tuple1 + tuple2
print(combined_tuple)

sliced_tuple = my_tuple[1:3]
print(sliced_tuple)

mixed_tuple = (10, "hello", [1, 2, 3])
print(mixed_tuple)

print(len(my_tuple))

a, b, c = my_tuple
print(a, b, c)


squares = tuple(x**2 for x in range(1, 6))
print(squares)
