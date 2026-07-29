const isEven = (num: number): boolean => {
  const rem = num % 2
  if (rem === 0) {
    return true
  } else {
    return false
  }
}

console.log(isEven(10))
console.log(isEven(11))
console.log(isEven(12))
console.log(isEven(13))
