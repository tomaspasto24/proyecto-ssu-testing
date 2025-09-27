import pytest
import requests
import json
import os
import time
import uuid
from typing import Dict, Any


@pytest.fixture(scope="session")
def base_url():
    return os.getenv("API_BASE_URL", "http://localhost:8080")


@pytest.fixture(scope="session")
def api_headers():
    return {
        "Content-Type": "application/json",
        "Accept": "application/json"
    }


@pytest.fixture(scope="session")
def session():
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Accept": "application/json"
    })
    return session


@pytest.fixture(scope="session")
def api_client(base_url, session):
    
    class APIClient:
        def __init__(self, base_url: str, session: requests.Session):
            self.base_url = base_url.rstrip('/')
            self.session = session
        
        def get(self, endpoint: str, params: Dict[str, Any] = None) -> requests.Response:
            url = f"{self.base_url}{endpoint}"
            return self.session.get(url, params=params)
        
        def post(self, endpoint: str, data: Dict[str, Any] = None) -> requests.Response:
            url = f"{self.base_url}{endpoint}"
            return self.session.post(url, json=data)
        
        def put(self, endpoint: str, data: Dict[str, Any] = None) -> requests.Response:
            url = f"{self.base_url}{endpoint}"
            return self.session.put(url, json=data)
        
        def delete(self, endpoint: str) -> requests.Response:
            url = f"{self.base_url}{endpoint}"
            return self.session.delete(url)
        
        def health_check(self) -> requests.Response:
            health_endpoints = ["/q/health", "/health", "/actuator/health", "/segments"]
            for endpoint in health_endpoints:
                response = self.get(endpoint)
                if response.status_code != 404:
                    return response
            return response
    
    return APIClient(base_url, session)


@pytest.fixture
def unique_test_id():
    return f"{int(time.time())}_{uuid.uuid4().hex[:8]}"

@pytest.fixture(autouse=True)
def cleanup_test_data():
    yield


def pytest_configure(config):
    config.addinivalue_line(
        "markers", "smoke: marca tests como smoke tests (críticos)"
    )
    config.addinivalue_line(
        "markers", "integration: marca tests como tests de integración"
    )
    config.addinivalue_line(
        "markers", "slow: marca tests que tardan mucho en ejecutarse"
    )


def pytest_collection_modifyitems(config, items):
    for item in items:
        if "test_segments" in item.nodeid:
            item.add_marker(pytest.mark.segments)
        elif "test_game_groups" in item.nodeid:
            item.add_marker(pytest.mark.game_groups)
        elif "test_notifications" in item.nodeid:
            item.add_marker(pytest.mark.notifications)
