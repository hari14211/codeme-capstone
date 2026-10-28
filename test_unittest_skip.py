import unittest

is_prod=True

class TestSkipExample(unittest.TestCase):
    @unittest.skipIf(is_prod, "Skipped because we are in prod env")
    def test_skip(self):
        self.assertTrue(True)



if __name__ == "__main__":
    unittest.main()