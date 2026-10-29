import pytest
import requests

BASE_URL = "https://api.example.com/users"


def test_user_response_structure():
    payloads = [
        {
            "user_id": 101,
            "include_address": False
        },
        {
            "user_id": 102,
            "include_address": True
        }
    ]

    for payload in payloads:
        response = requests.post(
            BASE_URL,
            json=payload
        )

        assert response.status_code == 200

        data = response.json()

        # Common response validation
        assert "user_id" in data
        assert "name" in data

        # Dynamic validation based on request payload
        if payload["include_address"]:
            assert "address" in data
            assert isinstance(data["address"], dict)
            assert "city" in data["address"]
        else:
            assert "address" not in data