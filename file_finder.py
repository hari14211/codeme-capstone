
import os

def find_file(folder,extenstion):
    for item in os.listdir(folder):
        path=os.path.join(folder,item)

        if os.path.isfile(path) and item.endswith(extenstion):
            print(f"Found: {path}")

        #Check if this path is folder, not a file and the function calls it self(This is recursion)
        if os.path.isdir(path):
            find_file(path,extenstion)

if __name__== "__main__":
    
    find_file(".",".txt")
    
