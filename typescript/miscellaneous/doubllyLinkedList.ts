class DoublyLinkedListNode {
  constructor (public value: unknown, public next: DoublyLinkedListNode | null = null, public prev: DoublyLinkedListNode | null = null) {
    this.value = value
    this.next = null
    this.prev = null
  }
}

const head = new DoublyLinkedListNode(10)

head.next = new DoublyLinkedListNode(20)
head.next.prev = head

head.next.next = new DoublyLinkedListNode(30)
head.next.next.prev = head.next

head.next.next.next = new DoublyLinkedListNode(40)
head.next.next.next.prev = head.next.next

let temp = head
let output = ''
while (temp !== null) {
  output += temp.value + ' '
  if (temp.next !== null) {
    output += '<->'
  }
  temp = temp.next as DoublyLinkedListNode
}

console.log(output)
