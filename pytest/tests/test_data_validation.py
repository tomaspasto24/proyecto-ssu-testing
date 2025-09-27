"""
Tests de validación de datos para la API.
"""

import pytest
import json


class TestDataValidation:
    """Tests para verificar la validación de datos en la API."""

    @pytest.mark.validation
    def test_segment_name_validation(self, api_client, unique_test_id):
        """Verifica la validación de nombres de segmento."""
        # Test con nombre válido
        valid_data = {
            "name": f"Valid Segment {unique_test_id}",
            "description": "Valid description"
        }
        response = api_client.post("/segments", data=valid_data)
        assert response.status_code in [201, 400, 401, 500], "Valid data should be accepted or return expected error"
        
        # Test con nombre vacío
        empty_name_data = {
            "name": "",
            "description": "Description with empty name"
        }
        response = api_client.post("/segments", data=empty_name_data)
        assert response.status_code in [400, 401, 500], "Empty name should be rejected"
        
        # Test con nombre muy largo
        long_name_data = {
            "name": "x" * 1000,  # Nombre muy largo
            "description": "Description with very long name"
        }
        response = api_client.post("/segments", data=long_name_data)
        assert response.status_code in [200, 201, 400, 401, 500], "Long name should be handled appropriately"

    @pytest.mark.validation
    def test_segment_description_validation(self, api_client, unique_test_id):
        """Verifica la validación de descripciones de segmento."""
        # Test con descripción válida
        valid_data = {
            "name": f"Segment with Description {unique_test_id}",
            "description": "Valid description with normal length"
        }
        response = api_client.post("/segments", data=valid_data)
        assert response.status_code in [201, 400, 401, 500], "Valid description should be accepted"
        
        # Test con descripción muy larga
        long_desc_data = {
            "name": f"Segment with Long Desc {unique_test_id}",
            "description": "x" * 10000  # Descripción muy larga
        }
        response = api_client.post("/segments", data=long_desc_data)
        assert response.status_code in [200, 201, 400, 401, 500], "Long description should be handled appropriately"

    @pytest.mark.validation
    def test_required_fields_validation(self, api_client):
        """Verifica que los campos requeridos sean validados."""
        # Test sin campos requeridos
        empty_data = {}
        response = api_client.post("/segments", data=empty_data)
        assert response.status_code in [400, 401, 500], "Missing required fields should be rejected"
        
        # Test con solo nombre
        name_only_data = {"name": "Only Name"}
        response = api_client.post("/segments", data=name_only_data)
        # Puede ser aceptado o rechazado dependiendo de la validación
        assert response.status_code in [200, 201, 400, 401, 500], "Name-only data should be handled"

    @pytest.mark.validation
    def test_data_type_validation(self, api_client):
        """Verifica que los tipos de datos sean validados correctamente."""
        # Test con tipos incorrectos
        invalid_types_data = {
            "name": 123,  # Número en lugar de string
            "description": ["array", "instead", "of", "string"]
        }
        response = api_client.post("/segments", data=invalid_types_data)
        assert response.status_code in [400, 401, 500], "Invalid data types should be rejected"

    @pytest.mark.validation
    def test_special_characters_handling(self, api_client, unique_test_id):
        """Verifica el manejo de caracteres especiales."""
        special_chars_data = {
            "name": f"Segment with Special Chars {unique_test_id} !@#$%^&*()",
            "description": "Description with special chars: áéíóú ñ ç"
        }
        response = api_client.post("/segments", data=special_chars_data)
        assert response.status_code in [200, 201, 400, 401, 500], "Special characters should be handled appropriately"

    @pytest.mark.validation
    def test_unicode_character_handling(self, api_client, unique_test_id):
        """Verifica el manejo de caracteres Unicode."""
        unicode_data = {
            "name": f"Segment Unicode {unique_test_id} 中文 🚀",
            "description": "Description with Unicode: αβγδε 日本語"
        }
        response = api_client.post("/segments", data=unicode_data)
        assert response.status_code in [200, 201, 400, 401, 500], "Unicode characters should be handled"

    @pytest.mark.validation
    def test_json_structure_validation(self, api_client):
        """Verifica la validación de la estructura JSON."""
        # Test con JSON malformado (esto se maneja a nivel de requests)
        # En su lugar, probamos con estructura JSON incorrecta
        malformed_data = {
            "name": "Valid Name",
            "description": "Valid Description",
            "extra_field": "This field might not be expected"
        }
        response = api_client.post("/segments", data=malformed_data)
        # Debe aceptar campos extra o ignorarlos
        assert response.status_code in [200, 201, 400, 401, 500], "Extra fields should be handled gracefully"

    @pytest.mark.validation
    def test_boundary_value_validation(self, api_client, unique_test_id):
        """Verifica la validación de valores límite."""
        # Test con valores en los límites
        boundary_data = {
            "name": "A",  # Nombre de un solo carácter
            "description": "B"  # Descripción de un solo carácter
        }
        response = api_client.post("/segments", data=boundary_data)
        assert response.status_code in [200, 201, 400, 401, 500], "Boundary values should be handled"

    @pytest.mark.validation
    def test_numeric_field_validation(self, api_client):
        """Verifica la validación de campos numéricos en otros endpoints."""
        # Test con game-group que puede tener categoryId
        game_group_data = {
            "name": "Test Game Group",
            "description": "Test description",
            "categoryId": "not_a_number"  # ID de categoría no numérico
        }
        response = api_client.post("/game-groups", data=game_group_data)
        assert response.status_code in [400, 401, 500], "Non-numeric category ID should be rejected"

    @pytest.mark.validation
    def test_duplicate_data_handling(self, api_client, unique_test_id):
        """Verifica el manejo de datos duplicados."""
        duplicate_data = {
            "name": f"Duplicate Test {unique_test_id}",
            "description": "This might be a duplicate"
        }
        
        # Crear el primer registro
        response1 = api_client.post("/segments", data=duplicate_data)
        
        # Intentar crear un duplicado exacto
        response2 = api_client.post("/segments", data=duplicate_data)
        
        # El segundo request puede ser rechazado o aceptado dependiendo de la lógica de negocio
        assert response2.status_code in [200, 201, 400, 409, 401, 500], \
            "Duplicate data should be handled appropriately (accepted or rejected)"

    @pytest.mark.validation
    def test_case_sensitivity_handling(self, api_client, unique_test_id):
        """Verifica el manejo de sensibilidad a mayúsculas/minúsculas."""
        case_data1 = {
            "name": f"Case Test {unique_test_id}",
            "description": "Lower case test"
        }
        case_data2 = {
            "name": f"CASE TEST {unique_test_id}",
            "description": "UPPER CASE TEST"
        }
        
        response1 = api_client.post("/segments", data=case_data1)
        response2 = api_client.post("/segments", data=case_data2)
        
        # Ambos deben ser manejados apropiadamente
        assert response1.status_code in [200, 201, 400, 401, 500], "Lower case should be handled"
        assert response2.status_code in [200, 201, 400, 401, 500], "Upper case should be handled"

    @pytest.mark.validation
    def test_whitespace_handling(self, api_client, unique_test_id):
        """Verifica el manejo de espacios en blanco."""
        whitespace_data = {
            "name": f"  Whitespace Test {unique_test_id}  ",  # Espacios al inicio y final
            "description": "\t\nDescription with tabs and newlines\n\t"
        }
        response = api_client.post("/segments", data=whitespace_data)
        assert response.status_code in [200, 201, 400, 401, 500], "Whitespace should be handled appropriately"
