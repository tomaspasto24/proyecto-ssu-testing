# SSU Backend Performance Testing con k6

## 📋 Pruebas Disponibles

### 1. Load Test (`load-test.js`)
- **Propósito**: Prueba de carga normal con usuarios virtuales controlados
- **Características**:
  - 10 usuarios virtuales por defecto
  - Duración de 30 segundos por defecto
  - Prueba endpoints principales con diferentes pesos
  - Thresholds: 95% de requests < 500ms, error rate < 10%

### 2. Stress Test (`stress-test.js`)
- **Propósito**: Encuentra el punto de quiebre del sistema
- **Características**:
  - Incremento gradual de carga (20 → 50 → 100 usuarios)
  - Operaciones concurrentes agresivas
  - Thresholds: 95% de requests < 1000ms, error rate < 15%

### 3. Spike Test (`spike-test.js`)
- **Propósito**: Prueba la recuperación del sistema ante picos de tráfico
- **Características**:
  - Picos súbitos de tráfico (200, 300, 400 usuarios)
  - Prueba de recuperación entre picos
  - Thresholds: 95% de requests < 2000ms, error rate < 25%

### 4. Volume Test (`volume-test.js`)
- **Propósito**: Prueba la estabilidad del sistema con carga sostenida
- **Características**:
  - Carga constante de 50 usuarios por 10 minutos
  - Diferentes tamaños de datos (pequeño, mediano, grande)
  - Thresholds: 95% de requests < 800ms, error rate < 10%


```bash
brew install k6
sudo apt-get install k6
choco install k6

chmod +x run-tests.sh
./run-tests.sh load
./run-tests.sh stress
./run-tests.sh spike
./run-tests.sh volume
./run-tests.sh all

```

