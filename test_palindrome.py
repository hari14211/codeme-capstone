import pytest

def is_palindrome(s):
    reverse_s=""
    for x in s:
        reverse_s = x+reverse_s
    return s==reverse_s

def test_palindrome():
    assert is_palindrome("malayalam") == True
    assert is_palindrome("python") == False