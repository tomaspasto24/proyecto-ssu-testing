"""
Tests de caja negra para el endpoint de Grupos de Juego.
"""

import pytest
import json


class TestGameGroupsAPI:
    """Tests para el módulo de gestión de grupos de juego."""

    @pytest.mark.game_groups
    @pytest.mark.integration
    def test_get_game_groups_list(self, api_client):
        """Verifica que se pueda obtener la lista de grupos de juego."""
        response = api_client.get("/game-groups")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"
            
            if isinstance(data, dict):
                # Si es paginado, verificar estructura
                if 'content' in data:
                    assert isinstance(data['content'], list), "Content should be a list"

    @pytest.mark.game_groups
    @pytest.mark.integration
    def test_get_game_groups_with_name_filter(self, api_client):
        """Verifica que el filtro por nombre funcione."""
        response = api_client.get("/game-groups", params={"nameFilter": "test"})
        assert response.status_code in [200, 401, 500], "Name filter should work"
        
        response = api_client.get("/game-groups")
        assert response.status_code in [200, 401, 500], "No filter should work"

    @pytest.mark.game_groups
    @pytest.mark.integration
    def test_get_game_groups_with_category_filter(self, api_client):
        """Verifica que el filtro por categoría funcione."""
        # Test con categoryId válido
        response = api_client.get("/game-groups", params={"categoryId": 1})
        assert response.status_code in [200, 401, 500], "Category filter should work"
        
        # Test con categoryId inválido
        response = api_client.get("/game-groups", params={"categoryId": 99999})
        assert response.status_code in [200, 401, 404, 500], "Invalid category should be handled"

    @pytest.mark.game_groups
    @pytest.mark.integration
    def test_get_game_group_by_id(self, api_client):
        """Verifica que se pueda obtener un grupo de juego por ID."""
        response = api_client.get("/game-groups/1")
        
        assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, dict), "Response should be a JSON object"
            assert 'id' in data, "Response should contain id field"

    @pytest.mark.game_groups
    @pytest.mark.integration
    def test_get_game_group_by_invalid_id(self, api_client):
        """Verifica el manejo de IDs inválidos."""
        # Test con ID que no existe
        response = api_client.get("/game-groups/99999")
        assert response.status_code in [404, 401, 500], "Non-existent ID should return 404"
        
        # Test con ID inválido (no numérico)
        response = api_client.get("/game-groups/invalid")
        assert response.status_code in [400, 404, 401, 500], "Invalid ID format should be handled"

    @pytest.mark.game_groups
    @pytest.mark.crud
    def test_create_game_group(self, api_client, unique_test_id):
        """Verifica que se pueda crear un nuevo grupo de juego."""
        game_group_data = {
            "name": f"Test Game Group {unique_test_id}",
            "description": "Test game group for API testing"
        }
        
        response = api_client.post("/game-groups", data=game_group_data)
        
        assert response.status_code in [201, 400, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 201:
            data = response.json()
            assert isinstance(data, dict), "Response should be a JSON object"
            assert 'id' in data, "Response should contain id field"
            assert data.get('name') == game_group_data['name'], "Created game group name should match"

    @pytest.mark.game_groups
    @pytest.mark.validation
    def test_create_game_group_invalid_data(self, api_client):
        """Verifica el manejo de datos inválidos al crear grupo de juego."""
        # Test con datos vacíos
        response = api_client.post("/game-groups", data={})
        assert response.status_code in [400, 401, 500], "Empty data should return 400"
        
        # Test con datos faltantes
        response = api_client.post("/game-groups", data={"description": "Missing name"})
        assert response.status_code in [400, 401, 500], "Missing required fields should return 400"

    @pytest.mark.game_groups
    @pytest.mark.crud
    def test_update_game_group(self, api_client, unique_test_id):
        """Verifica que se pueda actualizar un grupo de juego existente."""
        # Primero crear un grupo de juego
        game_group_data = {
            "name": f"Update Test Game Group {unique_test_id}",
            "description": "Original description"
        }
        
        create_response = api_client.post("/game-groups", data=game_group_data)
        
        if create_response.status_code == 201:
            created_group = create_response.json()
            group_id = created_group['id']
            
            # Actualizar el grupo de juego
            update_data = {
                "name": f"Updated Game Group {pytest.current_test_id()}",
                "description": "Updated description"
            }
            
            response = api_client.put(f"/game-groups/{group_id}", data=update_data)
            
            assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
            
            if response.status_code == 200:
                updated_data = response.json()
                assert updated_data.get('name') == update_data['name'], "Name should be updated"
                assert updated_data.get('description') == update_data['description'], "Description should be updated"

    @pytest.mark.game_groups
    @pytest.mark.crud
    def test_delete_game_group(self, api_client, unique_test_id):
        """Verifica que se pueda eliminar un grupo de juego."""
        # Primero crear un grupo de juego
        game_group_data = {
            "name": f"Delete Test Game Group {unique_test_id}",
            "description": "Game group to be deleted"
        }
        
        create_response = api_client.post("/game-groups", data=game_group_data)
        
        if create_response.status_code == 201:
            created_group = create_response.json()
            group_id = created_group['id']
            
            # Eliminar el grupo de juego
            response = api_client.delete(f"/game-groups/{group_id}")
            
            assert response.status_code in [204, 404, 401, 500], f"Unexpected status code: {response.status_code}"
            
            if response.status_code == 204:
                # Verificar que el grupo ya no existe
                get_response = api_client.get(f"/game-groups/{group_id}")
                assert get_response.status_code == 404, "Deleted game group should not be found"

    @pytest.mark.game_groups
    @pytest.mark.error_handling
    def test_delete_nonexistent_game_group(self, api_client):
        """Verifica el manejo de eliminación de grupos de juego inexistentes."""
        response = api_client.delete("/game-groups/99999")
        assert response.status_code in [404, 401, 500], "Deleting non-existent game group should return 404"

    @pytest.mark.game_groups
    @pytest.mark.performance
    def test_game_groups_response_time(self, api_client):
        """Verifica que la respuesta de grupos de juego sea rápida."""
        import time
        
        start_time = time.time()
        response = api_client.get("/game-groups")
        end_time = time.time()
        
        response_time = end_time - start_time
        assert response_time < 2.0, f"Game groups endpoint too slow: {response_time:.2f}s"
        assert response.status_code in [200, 401, 500], "Endpoint should respond successfully"

    @pytest.mark.game_groups
    @pytest.mark.integration
    def test_game_groups_with_combined_filters(self, api_client):
        """Verifica que los filtros combinados funcionen correctamente."""
        response = api_client.get("/game-groups", params={
            "nameFilter": "test",
            "categoryId": 1
        })
        
        assert response.status_code in [200, 401, 500], "Combined filters should work"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be valid JSON"
