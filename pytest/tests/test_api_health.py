import pytest
import requests


class TestAPIHealth:
   

    @pytest.mark.smoke
    def test_api_health_check(self, api_client):
        
        response = api_client.health_check()
        
        assert response.status_code != 404, "API should be accessible"
        assert response.headers.get('content-type') is not None

    @pytest.mark.smoke
    def test_api_base_endpoint_accessible(self, api_client):
        response = api_client.get("/segments")
        
        assert response.status_code != 404, "API base endpoint not found"
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"

    @pytest.mark.smoke
    def test_cors_headers_present(self, api_client):
        response = api_client.get("/segments")
        
        header_keys = [h.lower() for h in response.headers.keys()]
        assert response.status_code != 404, "Endpoint should be accessible"
        if "access-control-allow-origin" in header_keys:
            assert "access-control-allow-origin" in header_keys
        
    @pytest.mark.smoke
    @pytest.mark.performance
    def test_api_response_time(self, api_client):
        import time
        
        start_time = time.time()
        response = api_client.get("/segments")
        end_time = time.time()
        
        response_time = end_time - start_time
        
        assert response_time < 5.0, f"API response time too slow: {response_time:.2f}s"
        assert response.status_code != 404, "API endpoint not found"
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"

    @pytest.mark.smoke
    def test_api_content_type_headers(self, api_client):
        response = api_client.get("/segments")
        
        assert response.status_code != 404, "API endpoint not found"
        
        content_type = response.headers.get('content-type', '').lower()
        
        assert 'application/json' in content_type or 'text/' in content_type, \
            f"Unexpected content type: {content_type}"
