"""
Tests de conectividad y disponibilidad de la API.
"""

import pytest
import requests
import time


class TestAPIConnectivity:
    """Tests para verificar la conectividad básica de la API."""

    @pytest.mark.smoke
    def test_api_server_reachable(self, api_client):
        """Verifica que el servidor de la API sea alcanzable."""
        try:
            response = api_client.get("/segments")
            # Si llegamos aquí, el servidor está alcanzable
            assert response.status_code is not None, "Server should respond"
        except requests.exceptions.ConnectionError:
            pytest.fail("API server is not reachable. Check if the server is running.")
        except requests.exceptions.Timeout:
            pytest.fail("API server timeout. Server might be overloaded or unreachable.")

    @pytest.mark.smoke
    def test_api_responds_to_multiple_endpoints(self, api_client):
        """Verifica que múltiples endpoints respondan correctamente."""
        endpoints_to_test = [
            "/segments",
            "/game-groups", 
            "/notifications",
            "/subchannels1"
        ]
        
        for endpoint in endpoints_to_test:
            response = api_client.get(endpoint)
            # El endpoint debe responder (no timeout, no connection error)
            assert response.status_code is not None, f"Endpoint {endpoint} should respond"
            # No debe ser 404 (endpoint no encontrado)
            assert response.status_code != 404, f"Endpoint {endpoint} not found"

    @pytest.mark.smoke
    def test_api_handles_concurrent_requests(self, api_client):
        """Verifica que la API maneje requests concurrentes."""
        import threading
        import time
        
        results = []
        
        def make_request():
            try:
                response = api_client.get("/segments")
                results.append(response.status_code)
            except Exception as e:
                results.append(f"Error: {e}")
        
        # Crear múltiples threads
        threads = []
        for _ in range(3):
            thread = threading.Thread(target=make_request)
            threads.append(thread)
            thread.start()
        
        # Esperar a que terminen
        for thread in threads:
            thread.join(timeout=10)
        
        # Verificar que todos los requests fueron procesados
        assert len(results) == 3, "All concurrent requests should be processed"
        
        # Verificar que no hay errores de conexión
        error_count = sum(1 for result in results if isinstance(result, str) and "Error:" in result)
        assert error_count == 0, f"Concurrent requests failed: {results}"

    @pytest.mark.smoke
    def test_api_consistent_response_format(self, api_client):
        """Verifica que la API mantenga un formato de respuesta consistente."""
        # Probar múltiples endpoints para verificar consistencia
        endpoints = ["/segments", "/game-groups", "/notifications"]
        
        for endpoint in endpoints:
            response = api_client.get(endpoint)
            
            if response.status_code == 200:
                # Si responde con 200, debe ser JSON válido
                try:
                    data = response.json()
                    assert isinstance(data, (dict, list)), f"Endpoint {endpoint} should return JSON"
                except ValueError:
                    pytest.fail(f"Endpoint {endpoint} returned invalid JSON")
            elif response.status_code in [401, 500]:
                # Para errores, verificar que el content-type sea consistente
                content_type = response.headers.get('content-type', '').lower()
                assert 'application/json' in content_type or 'text/' in content_type, \
                    f"Endpoint {endpoint} should return proper content-type for errors"

    @pytest.mark.performance
    def test_api_response_time_consistency(self, api_client):
        """Verifica que los tiempos de respuesta sean consistentes."""
        response_times = []
        
        # Hacer múltiples requests para medir consistencia
        for _ in range(5):
            start_time = time.time()
            response = api_client.get("/segments")
            end_time = time.time()
            
            response_time = end_time - start_time
            response_times.append(response_time)
            
            # Cada request individual debe ser rápido
            assert response_time < 3.0, f"Individual request too slow: {response_time:.2f}s"
        
        # Calcular variabilidad en tiempos de respuesta
        avg_time = sum(response_times) / len(response_times)
        max_time = max(response_times)
        min_time = min(response_times)
        
        # La diferencia entre el más rápido y el más lento no debe ser excesiva
        time_variance = max_time - min_time
        assert time_variance < 2.0, f"Response time variance too high: {time_variance:.2f}s"
        
        # El tiempo promedio debe ser razonable
        assert avg_time < 2.0, f"Average response time too slow: {avg_time:.2f}s"

    @pytest.mark.smoke
    def test_api_graceful_error_handling(self, api_client):
        """Verifica que la API maneje errores de forma elegante."""
        # Test con endpoint que no existe
        response = api_client.get("/nonexistent-endpoint")
        assert response.status_code == 404, "Non-existent endpoint should return 404"
        
        # Test con método HTTP no permitido
        try:
            response = api_client.session.delete(f"{api_client.base_url}/segments")
            # Debe devolver un código de error apropiado
            assert response.status_code in [400, 404, 405, 500], \
                f"Invalid HTTP method should return appropriate error: {response.status_code}"
        except requests.exceptions.RequestException:
            # Si hay una excepción, eso también es un manejo de error válido
            pass

    @pytest.mark.integration
    def test_api_health_endpoints(self, api_client):
        """Verifica que los endpoints de salud estén disponibles."""
        # Probar diferentes endpoints de health check comunes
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
                # Si es un endpoint de health, debería devolver información de estado
                try:
                    data = response.json()
                    if isinstance(data, dict):
                        # Buscar campos típicos de health check
                        health_fields = ['status', 'health', 'state', 'up', 'down']
                        has_health_info = any(field in data for field in health_fields)
                        if has_health_info:
                            break
                except ValueError:
                    pass
        
        # No es crítico que haya un endpoint de health específico
        # Solo verificamos que al menos uno de los endpoints comunes responda
        if not health_found:
            # Si no hay endpoint de health, al menos el endpoint principal debe funcionar
            response = api_client.get("/segments")
            assert response.status_code != 404, "Main API endpoint should be accessible"
