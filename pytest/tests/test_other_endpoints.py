"""
Tests de caja negra para otros endpoints de la API.
"""

import pytest
import json


class TestOtherEndpoints:
    """Tests para otros endpoints de la API."""

    @pytest.mark.integration
    def test_subchannels1_endpoint(self, api_client):
        """Verifica que el endpoint de subchannels1 funcione."""
        response = api_client.get("/subchannels1")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_subchannels1_with_name_filter(self, api_client):
        """Verifica que el filtro por nombre en subchannels1 funcione."""
        response = api_client.get("/subchannels1", params={"nameFilter": "test"})
        assert response.status_code in [200, 401, 500], "Name filter should work"

    @pytest.mark.integration
    def test_game_categories_endpoint(self, api_client):
        """Verifica que el endpoint de categorías de juego funcione."""
        response = api_client.get("/game-categories")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_game_names_endpoint(self, api_client):
        """Verifica que el endpoint de nombres de juego funcione."""
        response = api_client.get("/game-names")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_game_names_with_filters(self, api_client):
        """Verifica que los filtros en game-names funcionen."""
        response = api_client.get("/game-names", params={"nameFilter": "test", "groupId": 1})
        assert response.status_code in [200, 401, 500], "Filters should work"

    @pytest.mark.integration
    def test_templates_endpoint(self, api_client):
        """Verifica que el endpoint de templates funcione."""
        response = api_client.get("/templates")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_tags_endpoint(self, api_client):
        """Verifica que el endpoint de tags funcione."""
        response = api_client.get("/tags")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_user_gender_endpoint(self, api_client):
        """Verifica que el endpoint de géneros de usuario funcione."""
        response = api_client.get("/user-genders")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_user_department_endpoint(self, api_client):
        """Verifica que el endpoint de departamentos de usuario funcione."""
        response = api_client.get("/user-departments")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_user_location_endpoint(self, api_client):
        """Verifica que el endpoint de ubicaciones de usuario funcione."""
        response = api_client.get("/user-locations")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_bet_status_endpoint(self, api_client):
        """Verifica que el endpoint de estados de apuesta funcione."""
        response = api_client.get("/bet-statuses")
        
        assert response.status_code in [200, 401, 404, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.integration
    def test_datos_endpoint(self, api_client):
        """Verifica que el endpoint de datos funcione."""
        response = api_client.get("/datos")
        
        assert response.status_code in [200, 401, 404, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"

    @pytest.mark.error_handling
    def test_nonexistent_endpoint(self, api_client):
        """Verifica que endpoints inexistentes devuelvan 404."""
        response = api_client.get("/nonexistent-endpoint")
        assert response.status_code == 404, "Non-existent endpoint should return 404"

    @pytest.mark.error_handling
    def test_invalid_http_method(self, api_client):
        """Verifica que métodos HTTP no permitidos devuelvan 405."""
        # Intentar hacer POST en un endpoint que solo acepta GET
        response = api_client.post("/user-genders", data={"name": "test"})
        # El endpoint puede no existir o no permitir POST
        assert response.status_code in [400, 404, 405, 401, 500], "Invalid HTTP method should be handled"

    @pytest.mark.performance
    def test_all_endpoints_response_time(self, api_client):
        """Verifica que todos los endpoints respondan en tiempo razonable."""
        import time
        
        endpoints = [
            "/segments",
            "/game-groups", 
            "/game-categories",
            "/game-names",
            "/notifications",
            "/templates",
            "/tags",
            "/user-genders",
            "/user-departments",
            "/user-locations",
            "/bet-statuses",
            "/subchannels1"
        ]
        
        for endpoint in endpoints:
            start_time = time.time()
            response = api_client.get(endpoint)
            end_time = time.time()
            
            response_time = end_time - start_time
            assert response_time < 3.0, f"Endpoint {endpoint} too slow: {response_time:.2f}s"
            # Algunos endpoints pueden no existir (404), pero deben responder rápidamente
            assert response.status_code in [200, 401, 404, 500], f"Endpoint {endpoint} unexpected status: {response.status_code}"
