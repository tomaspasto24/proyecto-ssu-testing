#!/usr/bin/env python3
"""
Script para ejecutar tests de rendimiento de la API.
"""

import os
import sys
import subprocess
import time
from pathlib import Path


def main():
    # Cambiar al directorio del proyecto
    test_dir = Path(__file__).parent.parent
    os.chdir(test_dir)
    
    # Establecer variable de entorno para la URL de la API
    api_url = os.getenv("API_BASE_URL", "http://localhost:8080")
    os.environ["API_BASE_URL"] = api_url
    
    print(f"⚡ Ejecutando Performance Tests para API SSU")
    print(f"📍 API URL: {api_url}")
    print(f"📁 Directorio: {test_dir}")
    
    # Ejecutar tests de rendimiento
    cmd = [
        sys.executable, "-m", "pytest",
        "-m", "performance",
        "-v",
        "--tb=short",
        "--html=reports/performance_report.html",
        "--self-contained-html",
        "--benchmark-only",
        "--benchmark-sort=mean",
        "tests/"
    ]
    
    start_time = time.time()
    
    try:
        result = subprocess.run(cmd, check=True)
        end_time = time.time()
        
        print(f"\n✅ Performance tests completados exitosamente")
        print(f"⏱️  Tiempo total: {end_time - start_time:.2f} segundos")
        return 0
    except subprocess.CalledProcessError as e:
        end_time = time.time()
        print(f"\n❌ Performance tests fallaron (código: {e.returncode})")
        print(f"⏱️  Tiempo total: {end_time - start_time:.2f} segundos")
        return e.returncode


if __name__ == "__main__":
    sys.exit(main())
