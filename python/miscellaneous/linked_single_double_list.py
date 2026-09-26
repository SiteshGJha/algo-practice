# Single Linked List


# class SinglyNode:
#     def __init__(self, value: any, next=None):
#         self.value = value
#         self.next = next

#     def __str__(self):
#         return str(self.value)

#     def __repr__(self):
#         return f"SinglyNode({self.value})"

#     def __eq__(self, other):
#         return self.value == other.value


# Head = SinglyNode(1)
# A = SinglyNode(3)
# B = SinglyNode(4)
# C = SinglyNode(7)


# Head.next = A
# A.next = B
# B.next = C

# curr = Head
# while curr:
#     print(curr)
#     curr = curr.next


# def display(head):
#     curr = head
#     elements = []
#     while curr:
#         elements.append(str(curr.value))
#         curr = curr.next

#     print("->".join(elements))


# display(Head)


# def search(head, val):
#     curr = head
#     while curr:
#         if val == curr.value:
#             return True
#         curr = curr.next
#     return False


# print(search(Head, 4))


# Doubly Linked List


class DoublyNode:
    def __init__(self, value: any, next=None, prev=None):
        self.value = value
        self.next = next
        self.prev = prev

    def __str__(self):
        return str(self.value)


head = tail = DoublyNode(1)
print(head)
print(tail)


def display(head):
    curr = head
    elements = []
    while curr:
        elements.append(str(curr.value))
        curr = curr.next
    print("<->".join(elements) + "<->")


display(head)


def insert_at_beginning(head, tail, value):
    new_node = DoublyNode(value, next=head)
    head.prev = new_node
    return new_node, tail


head, tail = insert_at_beginning(head, tail, 7)
display(head)


def insert_at_end(head, tail, value):
    new_node = DoublyNode(value, prev=tail)
    tail.next = new_node
    return head, new_node


head, tail = insert_at_end(head, tail, 8)
display(head)
