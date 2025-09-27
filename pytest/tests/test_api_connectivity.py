import pytest
import requests
import time


class TestAPIConnectivity:

    @pytest.mark.smoke
    def test_api_server_reachable(self, api_client):
        try:
            response = api_client.get("/segments")
            assert response.status_code is not None, "Server should respond"
        except requests.exceptions.ConnectionError:
            pytest.fail("API server is not reachable. Check if the server is running.")
        except requests.exceptions.Timeout:
            pytest.fail("API server timeout. Server might be overloaded or unreachable.")

    @pytest.mark.smoke
    def test_api_responds_to_multiple_endpoints(self, api_client):
        endpoints_to_test = [
            "/segments",
            "/game-groups", 
            "/notifications",
            "/subchannels1"
        ]
        
        for endpoint in endpoints_to_test:
            response = api_client.get(endpoint)
            assert response.status_code is not None, f"Endpoint {endpoint} should respond"
            assert response.status_code != 404, f"Endpoint {endpoint} not found"

    @pytest.mark.smoke
    def test_api_handles_concurrent_requests(self, api_client):
        import threading
        import time
        
        results = []
        
        def make_request():
            try:
                response = api_client.get("/segments")
                results.append(response.status_code)
            except Exception as e:
                results.append(f"Error: {e}")
        
        threads = []
        for _ in range(3):
            thread = threading.Thread(target=make_request)
            threads.append(thread)
            thread.start()
        
        for thread in threads:
            thread.join(timeout=10)
        
        assert len(results) == 3, "All concurrent requests should be processed"
        
        error_count = sum(1 for result in results if isinstance(result, str) and "Error:" in result)
        assert error_count == 0, f"Concurrent requests failed: {results}"

    @pytest.mark.smoke
    def test_api_consistent_response_format(self, api_client):
        endpoints = ["/segments", "/game-groups", "/notifications"]
        
        for endpoint in endpoints:
            response = api_client.get(endpoint)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    assert isinstance(data, (dict, list)), f"Endpoint {endpoint} should return JSON"
                except ValueError:
                    pytest.fail(f"Endpoint {endpoint} returned invalid JSON")
            elif response.status_code in [401, 500]:
                content_type = response.headers.get('content-type', '').lower()
                assert 'application/json' in content_type or 'text/' in content_type, \
                    f"Endpoint {endpoint} should return proper content-type for errors"

    @pytest.mark.performance
    def test_api_response_time_consistency(self, api_client):
        response_times = []
        
        for _ in range(5):
            start_time = time.time()
            response = api_client.get("/segments")
            end_time = time.time()
            
            response_time = end_time - start_time
            response_times.append(response_time)
            
            assert response_time < 3.0, f"Individual request too slow: {response_time:.2f}s"
        
        avg_time = sum(response_times) / len(response_times)
        max_time = max(response_times)
        min_time = min(response_times)
        
        time_variance = max_time - min_time
        assert time_variance < 2.0, f"Response time variance too high: {time_variance:.2f}s"
        
        assert avg_time < 2.0, f"Average response time too slow: {avg_time:.2f}s"

    @pytest.mark.smoke
    def test_api_graceful_error_handling(self, api_client):
       
        response = api_client.get("/nonexistent-endpoint")
        assert response.status_code == 404, "Non-existent endpoint should return 404"
        
        try:
            response = api_client.session.delete(f"{api_client.base_url}/segments")
            assert response.status_code in [400, 404, 405, 500], \
                f"Invalid HTTP method should return appropriate error: {response.status_code}"
        except requests.exceptions.RequestException:
            pass

    @pytest.mark.integration
    def test_api_health_endpoints(self, api_client):
       
        health_endpoints = [
            "/q/health",
            "/health", 
            "/actuator/health",
            "/api/health"
        ]
        
        health_found = False
        
        for endpoint in health_endpoints:
            response = api_client.get(endpoint)
            if response.status_code == 200:
                health_found = True
                try:
                    data = response.json()
                    if isinstance(data, dict):
                        health_fields = ['status', 'health', 'state', 'up', 'down']
                        has_health_info = any(field in data for field in health_fields)
                        if has_health_info:
                            break
                except ValueError:
                    pass
        
        if not health_found:
            response = api_client.get("/segments")
            assert response.status_code != 404, "Main API endpoint should be accessible"
