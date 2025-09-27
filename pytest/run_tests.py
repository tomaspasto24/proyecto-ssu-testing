#!/usr/bin/env python3
"""
Script principal para ejecutar los tests de la API SSU.
"""

import os
import sys
import subprocess
import argparse
from pathlib import Path


def run_command(command, description):
    """Ejecuta un comando y maneja errores."""
    print(f"\n{'='*50}")
    print(f"Ejecutando: {description}")
    print(f"Comando: {' '.join(command)}")
    print(f"{'='*50}")
    
    try:
        result = subprocess.run(command, check=True, capture_output=True, text=True)
        print(result.stdout)
        if result.stderr:
            print("STDERR:", result.stderr)
        return True
    except subprocess.CalledProcessError as e:
        print(f"Error ejecutando {description}:")
        print(f"Código de salida: {e.returncode}")
        print(f"STDOUT: {e.stdout}")
        print(f"STDERR: {e.stderr}")
        return False


def main():
    parser = argparse.ArgumentParser(description="Ejecutar tests de la API SSU")
    parser.add_argument("--markers", "-m", help="Ejecutar solo tests con marcadores específicos")
    parser.add_argument("--verbose", "-v", action="store_true", help="Modo verbose")
    parser.add_argument("--install", action="store_true", help="Instalar dependencias antes de ejecutar")
    parser.add_argument("--coverage", action="store_true", help="Generar reporte de cobertura")
    parser.add_argument("--html", action="store_true", help="Generar reporte HTML")
    parser.add_argument("--parallel", "-n", type=int, help="Ejecutar tests en paralelo")
    parser.add_argument("--api-url", default="http://localhost:8080", help="URL base de la API")
    
    args = parser.parse_args()
    
    # Cambiar al directorio del proyecto
    test_dir = Path(__file__).parent
    os.chdir(test_dir)
    
    # Establecer variable de entorno para la URL de la API
    os.environ["API_BASE_URL"] = args.api_url
    
    print(f"Ejecutando tests desde: {test_dir}")
    print(f"API URL: {args.api_url}")
    
    # Verificar si existe un entorno virtual
    venv_python = test_dir / "venv" / "bin" / "python"
    if venv_python.exists():
        python_executable = str(venv_python)
        print(f"Usando entorno virtual: {python_executable}")
    else:
        python_executable = sys.executable
        print(f"Usando Python del sistema: {python_executable}")
    
    # Instalar dependencias si se solicita
    if args.install:
        if not run_command([python_executable, "-m", "pip", "install", "-r", "requirements.txt"], 
                          "Instalando dependencias"):
            sys.exit(1)
    
    # Construir comando pytest
    cmd = [python_executable, "-m", "pytest"]
    
    if args.verbose:
        cmd.append("-v")
    
    if args.markers:
        cmd.extend(["-m", args.markers])
    
    if args.parallel:
        cmd.extend(["-n", str(args.parallel)])
    
    if args.coverage:
        cmd.extend(["--cov=.", "--cov-report=html:reports/coverage"])
    
    if args.html:
        cmd.extend(["--html=reports/report.html", "--self-contained-html"])
    
    # Agregar directorio de tests
    cmd.append("tests/")
    
    # Ejecutar tests
    if not run_command(cmd, "Ejecutando tests de la API"):
        print("\n❌ Los tests fallaron")
        sys.exit(1)
    
    print("\n✅ Tests completados exitosamente")
    
    # Mostrar reportes generados
    reports_dir = test_dir / "reports"
    if reports_dir.exists():
        print(f"\n📊 Reportes generados en: {reports_dir}")
        for report_file in reports_dir.iterdir():
            if report_file.is_file():
                print(f"  - {report_file.name}")


if __name__ == "__main__":
    main()
