
#map() is used to apply the same operation  to every item in a list without writing the for loop

def add_one(n):
    return n+1

numbers=[1,2,3,4,5]
increased_numbers=list(map(add_one,numbers))
print(increased_numbers)
