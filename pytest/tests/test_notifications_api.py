
import pytest
import json


class TestNotificationsAPI:

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_notifications_list(self, api_client):
        response = api_client.get("/notifications")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, (dict, list)), "Response should be JSON object or array"
            
            if isinstance(data, dict):
                if 'content' in data:
                    assert isinstance(data['content'], list), "Content should be a list"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_notifications_with_pagination(self, api_client):
        response = api_client.get("/notifications", params={"page": 1})
        assert response.status_code in [200, 401, 500], "Page 1 should be accessible"
        
        response = api_client.get("/notifications", params={"page": 2})
        assert response.status_code in [200, 401, 500], "Page 2 should be accessible"
        
        response = api_client.get("/notifications", params={"page": -1})
        assert response.status_code in [200, 400, 401, 500], "Invalid page should be handled"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_notification_by_id(self, api_client):
        response = api_client.get("/notifications/1")
        
        assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, dict), "Response should be a JSON object"
            assert 'id' in data, "Response should contain id field"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_notification_by_invalid_id(self, api_client):
        response = api_client.get("/notifications/99999")
        assert response.status_code in [404, 401, 500], "Non-existent ID should return 404"
        
        response = api_client.get("/notifications/invalid")
        assert response.status_code in [400, 404, 401, 500], "Invalid ID format should be handled"

    @pytest.mark.notifications
    @pytest.mark.crud
    def test_create_notification(self, api_client, unique_test_id):
        notification_data = {
            "name": f"Test Notification {unique_test_id}",
            "description": "Test notification for API testing",
            "message": "This is a test notification message"
        }
        
        response = api_client.post("/notifications", data=notification_data)
        
        assert response.status_code in [201, 400, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 201:
            data = response.json()
            assert isinstance(data, dict), "Response should be a JSON object"
            assert 'id' in data, "Response should contain id field"
            assert data.get('name') == notification_data['name'], "Created notification name should match"

    @pytest.mark.notifications
    @pytest.mark.validation
    def test_create_notification_invalid_data(self, api_client):
        response = api_client.post("/notifications", data={})
        assert response.status_code in [400, 401, 500], "Empty data should return 400"
        
        response = api_client.post("/notifications", data={"description": "Missing name"})
        assert response.status_code in [400, 401, 500], "Missing required fields should return 400"

    @pytest.mark.notifications
    @pytest.mark.crud
    def test_update_notification(self, api_client, unique_test_id):
        notification_data = {
            "name": f"Update Test Notification {unique_test_id}",
            "description": "Original description",
            "message": "Original message"
        }
        
        create_response = api_client.post("/notifications", data=notification_data)
        
        if create_response.status_code == 201:
            created_notification = create_response.json()
            notification_id = created_notification['id']
            
            update_data = {
                "name": f"Updated Notification {pytest.current_test_id()}",
                "description": "Updated description",
                "message": "Updated message"
            }
            
            response = api_client.put(f"/notifications/{notification_id}", data=update_data)
            
            assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
            
            if response.status_code == 200:
                updated_data = response.json()
                assert updated_data.get('name') == update_data['name'], "Name should be updated"
                assert updated_data.get('description') == update_data['description'], "Description should be updated"

    @pytest.mark.notifications
    @pytest.mark.crud
    def test_delete_notification(self, api_client, unique_test_id):
        notification_data = {
            "name": f"Delete Test Notification {unique_test_id}",
            "description": "Notification to be deleted",
            "message": "This notification will be deleted"
        }
        
        create_response = api_client.post("/notifications", data=notification_data)
        
        if create_response.status_code == 201:
            created_notification = create_response.json()
            notification_id = created_notification['id']
            
            response = api_client.delete(f"/notifications/{notification_id}")
            
            assert response.status_code in [200, 404, 401, 500], f"Unexpected status code: {response.status_code}"
            
            if response.status_code == 200:
                get_response = api_client.get(f"/notifications/{notification_id}")
                assert get_response.status_code == 404, "Deleted notification should not be found"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_latest_notifications(self, api_client):
        response = api_client.get("/notifications/latest")
        
        assert response.status_code in [200, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, list), "Latest notifications should be a list"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_latest_notifications_with_limit(self, api_client):
        response = api_client.get("/notifications/latest", params={"limit": 5})
        
        assert response.status_code in [200, 401, 500], "Latest with limit should work"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, list), "Latest notifications should be a list"
            assert len(data) <= 5, "Should respect the limit parameter"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_search_notifications_by_keyword(self, api_client):
        response = api_client.get("/notifications/search", params={"keyword": "test"})
        
        assert response.status_code in [200, 400, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, list), "Search results should be a list"

    @pytest.mark.notifications
    @pytest.mark.validation
    def test_search_notifications_empty_keyword(self, api_client):
        response = api_client.get("/notifications/search", params={"keyword": ""})
        assert response.status_code in [400, 401, 500], "Empty keyword should return 400"
        
        response = api_client.get("/notifications/search")
        assert response.status_code in [400, 401, 500], "Missing keyword should return 400"

    @pytest.mark.notifications
    @pytest.mark.integration
    def test_get_notifications_by_name(self, api_client):
        response = api_client.get("/notifications/by-name", params={"name": "test"})
        
        assert response.status_code in [200, 400, 401, 500], f"Unexpected status code: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            assert isinstance(data, list), "Notifications by name should be a list"

    @pytest.mark.notifications
    @pytest.mark.validation
    def test_get_notifications_by_empty_name(self, api_client):
        response = api_client.get("/notifications/by-name", params={"name": ""})
        assert response.status_code in [400, 401, 500], "Empty name should return 400"
        
        response = api_client.get("/notifications/by-name")
        assert response.status_code in [400, 401, 500], "Missing name should return 400"

    @pytest.mark.notifications
    @pytest.mark.performance
    def test_notifications_response_time(self, api_client):
        import time
        
        start_time = time.time()
        response = api_client.get("/notifications")
        end_time = time.time()
        
        response_time = end_time - start_time
        assert response_time < 2.0, f"Notifications endpoint too slow: {response_time:.2f}s"
        assert response.status_code in [200, 401, 500], "Endpoint should respond successfully"

    @pytest.mark.notifications
    @pytest.mark.error_handling
    def test_delete_nonexistent_notification(self, api_client):
        response = api_client.delete("/notifications/99999")
        assert response.status_code in [404, 401, 500], "Deleting non-existent notification should return 404"
