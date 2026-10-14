import time

def log_execution_time(func):
    def wrapper(*args,**kwargs):
        start_time=time.time()
        result=func(*args,**kwargs)
        end_time=time.time()
        duration=end_time-start_time
        print(f"{func.__name__} executed in {duration:.4f} seconds")
        return result
    return wrapper

@log_execution_time
def sample():
    print("Function completed")


if __name__== "__main__":
    sample()


