import pytest

def add(a, b):
    return a + b


@pytest.mark.parametrize("a,b,expected", [(1,2,3), (3,4,7)])
def test_add(a, b, expected):
    assert add(a,b) == expected