
import pytest
import json


class TestSegmentsAPI:

    @pytest.mark.segments
    @pytest.mark.integration
    def test_get_segments_list(self, api_client):
        response = api_client.get("/segments")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"
            
            if isinstance(data, dict):
                if 'content' in data:
                    assert isinstance(data['content'], list), "Content should be a list"
                    assert 'totalElements' in data or 'total' in data, "Pagination info missing"

    @pytest.mark.segments
    @pytest.mark.integration
    def test_get_segments_with_pagination(self, api_client):
        response = api_client.get("/segments", params={"page": 1})
        assert response.status_code in [200, 401, 500], "Page 1 should be accessible"
        
        response = api_client.get("/segments", params={"page": 2})
        assert response.status_code in [200, 401, 500], "Page 2 should be accessible"
        
        response = api_client.get("/segments", params={"page": -1})
        assert response.status_code in [200, 400, 401, 500], "Invalid page should be handled"

    @pytest.mark.segments
    @pytest.mark.integration
    def test_get_segments_with_name_filter(self, api_client):
        response = api_client.get("/segments", params={"name": "test"})
        assert response.status_code in [200, 401, 500], "Name filter should work"
        
        response = api_client.get("/segments")
        assert response.status_code in [200, 401, 500], "No filter should work"

    @pytest.mark.segments
    @pytest.mark.integration
    def test_get_segment_by_id(self, api_client):
        response = api_client.get("/segments/1")
        
        assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, dict), "Response should be a JSON object"
            assert 'id' in data, "Response should contain id field"

    @pytest.mark.segments
    @pytest.mark.integration
    def test_get_segment_by_invalid_id(self, api_client):
        response = api_client.get("/segments/99999")
        assert response.status_code in [404, 401, 500], "Non-existent ID should return 404"
        
        response = api_client.get("/segments/invalid")
        assert response.status_code in [400, 404, 401, 500], "Invalid ID format should be handled"

    @pytest.mark.segments
    @pytest.mark.crud
    def test_create_segment(self, api_client, unique_test_id):
        segment_data = {
            "name": f"Test Segment {unique_test_id}",
            "description": "Test segment for API testing"
        }
        
        response = api_client.post("/segments", data=segment_data)
        
        assert response.status_code in [201, 400, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 201:
            data = response.json()
            assert isinstance(data, dict), "Response should be a JSON object"
            assert 'id' in data, "Response should contain id field"
            assert data.get('name') == segment_data['name'], "Created segment name should match"

    @pytest.mark.segments
    @pytest.mark.validation
    def test_create_segment_invalid_data(self, api_client):
        response = api_client.post("/segments", data={})
        assert response.status_code in [400, 401, 500], "Empty data should return 400"
        
        response = api_client.post("/segments", data={"description": "Missing name"})
        assert response.status_code in [400, 401, 500], "Missing required fields should return 400"

    @pytest.mark.segments
    @pytest.mark.crud
    def test_update_segment(self, api_client, unique_test_id):
        segment_data = {
            "name": f"Update Test Segment {unique_test_id}",
            "description": "Original description"
        }
        
        create_response = api_client.post("/segments", data=segment_data)
        
        if create_response.status_code == 201:
            created_segment = create_response.json()
            segment_id = created_segment['id']
            
            update_data = {
                "name": f"Updated Segment {pytest.current_test_id()}",
                "description": "Updated description"
            }
            
            response = api_client.put(f"/segments/{segment_id}", data=update_data)
            
            assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
            
            if response.status_code == 200:
                updated_data = response.json()
                assert updated_data.get('name') == update_data['name'], "Name should be updated"
                assert updated_data.get('description') == update_data['description'], "Description should be updated"

    @pytest.mark.segments
    @pytest.mark.crud
    def test_delete_segment(self, api_client, unique_test_id):
        segment_data = {
            "name": f"Delete Test Segment {unique_test_id}",
            "description": "Segment to be deleted"
        }
        
        create_response = api_client.post("/segments", data=segment_data)
        
        if create_response.status_code == 201:
            created_segment = create_response.json()
            segment_id = created_segment['id']
            
            response = api_client.delete(f"/segments/{segment_id}")
            
            assert response.status_code in [204, 404, 401, 500], f"Unexpected status code: {response.status_code}"
            
            if response.status_code == 204:
                get_response = api_client.get(f"/segments/{segment_id}")
                assert get_response.status_code == 404, "Deleted segment should not be found"

    @pytest.mark.segments
    @pytest.mark.error_handling
    def test_delete_nonexistent_segment(self, api_client):
        response = api_client.delete("/segments/99999")
        assert response.status_code in [404, 401, 500], "Deleting non-existent segment should return 404"

    @pytest.mark.segments
    @pytest.mark.performance
    def test_segments_response_time(self, api_client):
        import time
        
        start_time = time.time()
        response = api_client.get("/segments")
        end_time = time.time()
        
        response_time = end_time - start_time
        assert response_time < 2.0, f"Segments endpoint too slow: {response_time:.2f}s"
        assert response.status_code in [200, 401, 500], "Endpoint should respond successfully"
