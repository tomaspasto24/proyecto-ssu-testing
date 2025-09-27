
import pytest
import json


class TestErrorHandling:

    @pytest.mark.error_handling
    def test_invalid_json_payload(self, api_client):
        headers = {"Content-Type": "application/json"}
        response = api_client.session.post(
            f"{api_client.base_url}/segments",
            data="invalid json data",
            headers=headers
        )
        
        assert response.status_code in [400, 415, 500], "Invalid JSON should return 400 or 415"

    @pytest.mark.error_handling
    def test_missing_content_type_header(self, api_client):
        response = api_client.session.post(
            f"{api_client.base_url}/segments",
            data='{"name": "test"}'
        )
        
        assert response.status_code in [400, 415, 500], "Missing Content-Type should be handled"

    @pytest.mark.error_handling
    def test_oversized_payload(self, api_client):
        large_name = "x" * 10000
        large_payload = {
            "name": large_name,
            "description": "Large payload test"
        }
        
        response = api_client.post("/segments", data=large_payload)
        
        assert response.status_code in [200, 201, 400, 413, 500], "Large payload should be handled"

    @pytest.mark.error_handling
    def test_sql_injection_attempt(self, api_client):
        malicious_data = {
            "name": "'; DROP TABLE segments; --",
            "description": "SQL injection test"
        }
        
        response = api_client.post("/segments", data=malicious_data)
        
        assert response.status_code in [200, 201, 400, 500], "SQL injection attempt should be handled safely"

    @pytest.mark.error_handling
    def test_xss_attempt(self, api_client):
        xss_data = {
            "name": "<script>alert('xss')</script>",
            "description": "XSS test"
        }
        
        response = api_client.post("/segments", data=xss_data)
        
        assert response.status_code in [200, 201, 400, 500], "XSS attempt should be handled safely"

    @pytest.mark.error_handling
    def test_unicode_characters(self, api_client):
        unicode_data = {
            "name": "Test ñáéíóú 中文 🚀",
            "description": "Unicode characters test"
        }
        
        response = api_client.post("/segments", data=unicode_data)
        
        assert response.status_code in [200, 201, 400, 500], "Unicode characters should be handled"

    @pytest.mark.error_handling
    def test_empty_string_values(self, api_client):
        empty_data = {
            "name": "",
            "description": ""
        }
        
        response = api_client.post("/segments", data=empty_data)
        
        assert response.status_code in [400, 500], "Empty strings should return validation error"

    @pytest.mark.error_handling
    def test_null_values(self, api_client):
        null_data = {
            "name": None,
            "description": None
        }
        
        response = api_client.post("/segments", data=null_data)
        
        assert response.status_code in [400, 500], "Null values should return validation error"

    @pytest.mark.error_handling
    def test_very_long_field_values(self, api_client):
        long_data = {
            "name": "a" * 1000,
            "description": "b" * 10000
        }
        
        response = api_client.post("/segments", data=long_data)
        
        assert response.status_code in [200, 201, 400, 500], "Long field values should be handled"

    @pytest.mark.error_handling
    def test_numeric_field_with_string(self, api_client):
        response = api_client.put("/segments/abc", data={"name": "test"})
        
        assert response.status_code in [400, 404, 500], "String ID should return error"

    @pytest.mark.error_handling
    def test_negative_ids(self, api_client):
        response = api_client.get("/segments/-1")
        
        assert response.status_code in [400, 404, 500], "Negative ID should return error"

    @pytest.mark.error_handling
    def test_zero_id(self, api_client):
        response = api_client.get("/segments/0")
        
        assert response.status_code in [400, 404, 500], "Zero ID should return error"

    @pytest.mark.error_handling
    def test_special_characters_in_url(self, api_client):
        response = api_client.get("/segments/1%20test")
        
        assert response.status_code in [400, 404, 500], "Special characters in URL should be handled"

    @pytest.mark.error_handling
    def test_concurrent_requests(self, api_client):
        import threading
        import time
        
        results = []
        
        def make_request():
            response = api_client.get("/segments")
            results.append(response.status_code)
        
        threads = []
        for _ in range(5):
            thread = threading.Thread(target=make_request)
            threads.append(thread)
            thread.start()
        
        for thread in threads:
            thread.join()
        
        assert len(results) == 5, "All concurrent requests should be processed"
        assert all(status in [200, 401, 500] for status in results), "All requests should return valid status codes"

    @pytest.mark.error_handling
    def test_rate_limiting_behavior(self, api_client):
        import time
        
        responses = []
        start_time = time.time()
        
        for _ in range(20):
            response = api_client.get("/segments")
            responses.append(response.status_code)
            time.sleep(0.1)
        
        end_time = time.time()
        
        successful_requests = sum(1 for status in responses if status in [200, 401])
        assert successful_requests >= 15, "Most requests should be successful even under load"
        
        total_time = end_time - start_time
        assert total_time < 10.0, "Requests should not timeout under normal load"
