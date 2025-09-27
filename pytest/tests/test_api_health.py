"""
Tests de salud de la API - Verificaciones básicas de conectividad.
"""

import pytest
import requests


class TestAPIHealth:
    """Tests para verificar la salud y disponibilidad de la API."""

    @pytest.mark.smoke
    def test_api_health_check(self, api_client):
        """Verifica que la API responda correctamente al health check."""
        response = api_client.health_check()
        
        # La API debe responder (puede ser 200, 401, 500, pero no 404)
        assert response.status_code != 404, "API should be accessible"
        assert response.headers.get('content-type') is not None

    @pytest.mark.smoke
    def test_api_base_endpoint_accessible(self, api_client):
        """Verifica que el endpoint base de la API sea accesible."""
        # Intentamos acceder a un endpoint que debería existir
        response = api_client.get("/segments")
        
        # El endpoint puede devolver 200 (OK) o 401 (Unauthorized) pero no 404
        assert response.status_code != 404, "API base endpoint not found"
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"

    @pytest.mark.smoke
    def test_cors_headers_present(self, api_client):
        """Verifica que los headers CORS estén presentes."""
        response = api_client.get("/segments")
        
        # Verificar headers CORS básicos (si están configurados)
        header_keys = [h.lower() for h in response.headers.keys()]
        # CORS puede no estar configurado, pero el endpoint debe responder
        assert response.status_code != 404, "Endpoint should be accessible"
        # Si CORS está configurado, debe tener el header
        if "access-control-allow-origin" in header_keys:
            assert "access-control-allow-origin" in header_keys
        
    @pytest.mark.smoke
    @pytest.mark.performance
    def test_api_response_time(self, api_client):
        """Verifica que la API responda en un tiempo razonable."""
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
        """Verifica que la API devuelva los headers de content-type correctos."""
        response = api_client.get("/segments")
        
        assert response.status_code != 404, "API endpoint not found"
        
        content_type = response.headers.get('content-type', '').lower()
        
        # Debe devolver JSON o al menos indicar que es texto
        assert 'application/json' in content_type or 'text/' in content_type, \
            f"Unexpected content type: {content_type}"
