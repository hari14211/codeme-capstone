
def prime_generator(start,end):

    for num in range(start,end+1):
        if num<2:
            continue

        is_prime=True
        for i in range(2,int(num**0.5)+1):
            if num%i==0:
                is_prime=False
                break
        if is_prime:
            yield num


if __name__== "__main__":
    for p in prime_generator(1,20):
        print(p)

    
