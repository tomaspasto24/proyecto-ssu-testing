#!/usr/bin/env python3
"""
Script para ejecutar solo los smoke tests (tests críticos).
"""

import os
import sys
import subprocess
from pathlib import Path


def main():
    # Cambiar al directorio del proyecto
    test_dir = Path(__file__).parent.parent
    os.chdir(test_dir)
    
    # Establecer variable de entorno para la URL de la API
    api_url = os.getenv("API_BASE_URL", "http://localhost:8080")
    os.environ["API_BASE_URL"] = api_url
    
    print(f"🚀 Ejecutando Smoke Tests para API SSU")
    print(f"📍 API URL: {api_url}")
    print(f"📁 Directorio: {test_dir}")
    
    # Ejecutar solo smoke tests
    cmd = [
        sys.executable, "-m", "pytest",
        "-m", "smoke",
        "-v",
        "--tb=short",
        "--html=reports/smoke_report.html",
        "--self-contained-html",
        "tests/"
    ]
    
    try:
        result = subprocess.run(cmd, check=True)
        print("\n✅ Smoke tests completados exitosamente")
        return 0
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Smoke tests fallaron (código: {e.returncode})")
        return e.returncode


if __name__ == "__main__":
    sys.exit(main())
