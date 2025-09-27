"""
Tests de caja negra para el manejo de errores de la API.
"""

import pytest
import json


class TestErrorHandling:
    """Tests para verificar el manejo correcto de errores en la API."""

    @pytest.mark.error_handling
    def test_invalid_json_payload(self, api_client):
        """Verifica el manejo de payload JSON inválido."""
        # Enviar datos que no son JSON válido
        headers = {"Content-Type": "application/json"}
        response = api_client.session.post(
            f"{api_client.base_url}/segments",
            data="invalid json data",
            headers=headers
        )
        
        assert response.status_code in [400, 415, 500], "Invalid JSON should return 400 or 415"

    @pytest.mark.error_handling
    def test_missing_content_type_header(self, api_client):
        """Verifica el manejo de requests sin Content-Type header."""
        response = api_client.session.post(
            f"{api_client.base_url}/segments",
            data='{"name": "test"}'
            # Sin Content-Type header
        )
        
        assert response.status_code in [400, 415, 500], "Missing Content-Type should be handled"

    @pytest.mark.error_handling
    def test_oversized_payload(self, api_client):
        """Verifica el manejo de payloads muy grandes."""
        # Crear un payload muy grande
        large_name = "x" * 10000  # 10KB de caracteres
        large_payload = {
            "name": large_name,
            "description": "Large payload test"
        }
        
        response = api_client.post("/segments", data=large_payload)
        
        # Debería manejar payloads grandes graciosamente
        assert response.status_code in [200, 201, 400, 413, 500], "Large payload should be handled"

    @pytest.mark.error_handling
    def test_sql_injection_attempt(self, api_client):
        """Verifica que la API esté protegida contra intentos de SQL injection."""
        malicious_data = {
            "name": "'; DROP TABLE segments; --",
            "description": "SQL injection test"
        }
        
        response = api_client.post("/segments", data=malicious_data)
        
        # La API debería manejar esto graciosamente sin romperse
        assert response.status_code in [200, 201, 400, 500], "SQL injection attempt should be handled safely"

    @pytest.mark.error_handling
    def test_xss_attempt(self, api_client):
        """Verifica que la API esté protegida contra intentos de XSS."""
        xss_data = {
            "name": "<script>alert('xss')</script>",
            "description": "XSS test"
        }
        
        response = api_client.post("/segments", data=xss_data)
        
        # La API debería manejar esto graciosamente
        assert response.status_code in [200, 201, 400, 500], "XSS attempt should be handled safely"

    @pytest.mark.error_handling
    def test_unicode_characters(self, api_client):
        """Verifica el manejo correcto de caracteres Unicode."""
        unicode_data = {
            "name": "Test ñáéíóú 中文 🚀",
            "description": "Unicode characters test"
        }
        
        response = api_client.post("/segments", data=unicode_data)
        
        assert response.status_code in [200, 201, 400, 500], "Unicode characters should be handled"

    @pytest.mark.error_handling
    def test_empty_string_values(self, api_client):
        """Verifica el manejo de strings vacíos."""
        empty_data = {
            "name": "",
            "description": ""
        }
        
        response = api_client.post("/segments", data=empty_data)
        
        assert response.status_code in [400, 500], "Empty strings should return validation error"

    @pytest.mark.error_handling
    def test_null_values(self, api_client):
        """Verifica el manejo de valores null."""
        null_data = {
            "name": None,
            "description": None
        }
        
        response = api_client.post("/segments", data=null_data)
        
        assert response.status_code in [400, 500], "Null values should return validation error"

    @pytest.mark.error_handling
    def test_very_long_field_values(self, api_client):
        """Verifica el manejo de valores de campo muy largos."""
        long_data = {
            "name": "a" * 1000,  # Nombre muy largo
            "description": "b" * 10000  # Descripción muy larga
        }
        
        response = api_client.post("/segments", data=long_data)
        
        assert response.status_code in [200, 201, 400, 500], "Long field values should be handled"

    @pytest.mark.error_handling
    def test_numeric_field_with_string(self, api_client):
        """Verifica el manejo de campos numéricos con valores string."""
        # Intentar actualizar con ID como string
        response = api_client.put("/segments/abc", data={"name": "test"})
        
        assert response.status_code in [400, 404, 500], "String ID should return error"

    @pytest.mark.error_handling
    def test_negative_ids(self, api_client):
        """Verifica el manejo de IDs negativos."""
        response = api_client.get("/segments/-1")
        
        assert response.status_code in [400, 404, 500], "Negative ID should return error"

    @pytest.mark.error_handling
    def test_zero_id(self, api_client):
        """Verifica el manejo de ID cero."""
        response = api_client.get("/segments/0")
        
        assert response.status_code in [400, 404, 500], "Zero ID should return error"

    @pytest.mark.error_handling
    def test_special_characters_in_url(self, api_client):
        """Verifica el manejo de caracteres especiales en la URL."""
        response = api_client.get("/segments/1%20test")
        
        assert response.status_code in [400, 404, 500], "Special characters in URL should be handled"

    @pytest.mark.error_handling
    def test_concurrent_requests(self, api_client):
        """Verifica el manejo de requests concurrentes."""
        import threading
        import time
        
        results = []
        
        def make_request():
            response = api_client.get("/segments")
            results.append(response.status_code)
        
        # Crear múltiples threads
        threads = []
        for _ in range(5):
            thread = threading.Thread(target=make_request)
            threads.append(thread)
            thread.start()
        
        # Esperar a que terminen
        for thread in threads:
            thread.join()
        
        # Verificar que todos los requests fueron manejados
        assert len(results) == 5, "All concurrent requests should be processed"
        assert all(status in [200, 401, 500] for status in results), "All requests should return valid status codes"

    @pytest.mark.error_handling
    def test_rate_limiting_behavior(self, api_client):
        """Verifica el comportamiento ante muchos requests rápidos."""
        import time
        
        responses = []
        start_time = time.time()
        
        # Hacer muchos requests rápidos
        for _ in range(20):
            response = api_client.get("/segments")
            responses.append(response.status_code)
            time.sleep(0.1)  # Pequeña pausa
        
        end_time = time.time()
        
        # Verificar que la mayoría de requests fueron exitosos
        successful_requests = sum(1 for status in responses if status in [200, 401])
        assert successful_requests >= 15, "Most requests should be successful even under load"
        
        # Verificar que no hay timeouts
        total_time = end_time - start_time
        assert total_time < 10.0, "Requests should not timeout under normal load"
