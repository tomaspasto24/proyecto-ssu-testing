#!/usr/bin/env python3
"""
Script para mostrar un resumen del estado de los tests de la API.
"""

import os
import subprocess
import sys
from pathlib import Path


def run_command(cmd, description):
    """Ejecuta un comando y devuelve el resultado."""
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, shell=True)
        return result.returncode == 0, result.stdout, result.stderr
    except Exception as e:
        return False, "", str(e)


def main():    
    test_dir = Path(__file__).parent
    os.chdir(test_dir)
    
    test_files = list(Path("tests").glob("test_*.py"))
    for test_file in test_files:
        print(f"   - {test_file.name}")
    
    success, stdout, stderr = run_command("python3 -m pytest --collect-only -q", "Contando tests")
    if success:
        lines = stdout.strip().split('\n')
        test_count = len([line for line in lines if line.startswith('tests/') and '::test_' in line])
        print(f"🧪 Total de tests: {test_count}")
    print()
    
    print("Ejecutando Smoke Tests")
    success, stdout, stderr = run_command("python3 -m pytest -m smoke -v --tb=no", "Smoke tests")
    
    if success:
        print("Smoke Tests Pasaron")
        lines = stdout.split('\n')
        for line in lines:
            if 'passed' in line and 'warnings' in line:
                print(f"   {line.strip()}")
    else:
        print("Smoke Tests Fallaron")
        print(f"Error: {stderr}")
    print()
    
    print("Ejecutando Todos los Tests")
    success, stdout, stderr = run_command("python3 -m pytest -v --tb=no", "Todos los tests")
    
    if success:
        print("Todos los Tests Pasaron")
        lines = stdout.split('\n')
        for line in lines:
            if 'passed' in line and 'warnings' in line:
                print(f"   {line.strip()}")
    else:
        print("Algunos Tests Fallaron")
        print(f"   Error: {stderr}")
    print()
    
    reports_dir = Path("reports")
    if reports_dir.exists():
        print("Reportes:")
        for report_file in reports_dir.iterdir():
            if report_file.is_file():
                size = report_file.stat().st_size
                print(f"   - {report_file.name} ({size:,} bytes)")
    print()
    
    # Mostrar comandos útiles
    print("🛠️  Comandos útiles:")
    print("   python3 run_tests.py                    # Ejecutar todos los tests")
    print("   python3 scripts/run_smoke_tests.py      # Solo smoke tests")
    print("   python3 scripts/run_performance_tests.py # Solo tests de rendimiento")
    print("   python3 -m pytest -m smoke              # Solo smoke tests")
    print("   python3 -m pytest -m integration        # Solo tests de integración")
    print("   python3 -m pytest -m crud               # Solo tests CRUD")
    print("   python3 -m pytest -m validation         # Solo tests de validación")
    print("   python3 -m pytest -m error_handling     # Solo tests de manejo de errores")
    print("   python3 -m pytest -m performance        # Solo tests de rendimiento")
    print()
    
    # Estado final
    if success:
        print("🎉 ESTADO: TODOS LOS TESTS FUNCIONAN CORRECTAMENTE")
        print("✅ La suite de tests de caja negra está lista para uso")
    else:
        print("⚠️  ESTADO: ALGUNOS TESTS NECESITAN ATENCIÓN")
        print("❌ Revisar los errores antes de usar en producción")
    
    print("=" * 60)


if __name__ == "__main__":
    main()
