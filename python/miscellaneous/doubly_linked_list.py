class DoublyLinkedListNode:
    def __init__(self, value: any):
        self.value = value
        self.next = None
        self.prev = None


if __name__ == "__main__":
    head = DoublyLinkedListNode(10)
    head.next = DoublyLinkedListNode(20)
    head.next.prev = head

    head.next.next = DoublyLinkedListNode(30)
    head.next.next.prev = head.next

    head.next.next.next = DoublyLinkedListNode(40)
    head.next.next.next.prev = head.next.next

    temp = head
    output = ""
    while temp is not None:
        output += str(temp.value) + " "
        if temp.next is not None:
            output += "<->"
        temp = temp.next

    print(output)
