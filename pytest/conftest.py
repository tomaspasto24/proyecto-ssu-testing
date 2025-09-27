"""
Configuración global para los tests de pytest.
Define fixtures comunes y configuración de la suite de tests.
"""

import pytest
import requests
import json
import os
import time
import uuid
from typing import Dict, Any


@pytest.fixture(scope="session")
def base_url():
    """URL base de la API para testing."""
    return os.getenv("API_BASE_URL", "http://localhost:8080")


@pytest.fixture(scope="session")
def api_headers():
    """Headers por defecto para las peticiones HTTP."""
    return {
        "Content-Type": "application/json",
        "Accept": "application/json"
    }


@pytest.fixture(scope="session")
def session():
    """Sesión HTTP reutilizable para los tests."""
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Accept": "application/json"
    })
    return session


@pytest.fixture(scope="session")
def api_client(base_url, session):
    """Cliente HTTP configurado para interactuar con la API."""
    
    class APIClient:
        def __init__(self, base_url: str, session: requests.Session):
            self.base_url = base_url.rstrip('/')
            self.session = session
        
        def get(self, endpoint: str, params: Dict[str, Any] = None) -> requests.Response:
            """Realiza petición GET."""
            url = f"{self.base_url}{endpoint}"
            return self.session.get(url, params=params)
        
        def post(self, endpoint: str, data: Dict[str, Any] = None) -> requests.Response:
            """Realiza petición POST."""
            url = f"{self.base_url}{endpoint}"
            return self.session.post(url, json=data)
        
        def put(self, endpoint: str, data: Dict[str, Any] = None) -> requests.Response:
            """Realiza petición PUT."""
            url = f"{self.base_url}{endpoint}"
            return self.session.put(url, json=data)
        
        def delete(self, endpoint: str) -> requests.Response:
            """Realiza petición DELETE."""
            url = f"{self.base_url}{endpoint}"
            return self.session.delete(url)
        
        def health_check(self) -> requests.Response:
            """Verifica que la API esté disponible."""
            # Intentar varios endpoints de health check comunes
            health_endpoints = ["/q/health", "/health", "/actuator/health", "/segments"]
            for endpoint in health_endpoints:
                response = self.get(endpoint)
                if response.status_code != 404:
                    return response
            # Si ninguno funciona, devolver el último intento
            return response
    
    return APIClient(base_url, session)


@pytest.fixture
def unique_test_id():
    """Genera un ID único para cada test."""
    return f"{int(time.time())}_{uuid.uuid4().hex[:8]}"

@pytest.fixture(autouse=True)
def cleanup_test_data():
    """Fixture que se ejecuta automáticamente para limpiar datos de test."""
    yield  # Aquí se ejecutan los tests
    # Aquí se puede agregar lógica de limpieza si es necesaria


def pytest_configure(config):
    """Configuración inicial de pytest."""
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
    """Modifica la colección de tests."""
    # Agregar marcadores automáticamente basado en el nombre del archivo
    for item in items:
        if "test_segments" in item.nodeid:
            item.add_marker(pytest.mark.segments)
        elif "test_game_groups" in item.nodeid:
            item.add_marker(pytest.mark.game_groups)
        elif "test_notifications" in item.nodeid:
            item.add_marker(pytest.mark.notifications)
