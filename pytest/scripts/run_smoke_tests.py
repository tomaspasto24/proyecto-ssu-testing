#!/usr/bin/env python3

import os
import sys
import subprocess
from pathlib import Path


def main():
   
    test_dir = Path(__file__).parent.parent
    os.chdir(test_dir)
    
   
    api_url = os.getenv("API_BASE_URL", "http://localhost:8080")
    os.environ["API_BASE_URL"] = api_url
    
    print(f"🚀 Ejecutando Smoke Tests para API SSU")
    print(f"📍 API URL: {api_url}")
    print(f"📁 Directorio: {test_dir}")
    
   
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
