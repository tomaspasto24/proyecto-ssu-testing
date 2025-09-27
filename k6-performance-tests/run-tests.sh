#!/bin/bash

# SSU Backend Performance Testing Script
# This script provides easy commands to run different types of performance tests

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
BASE_URL="http://localhost:8080"
VUS="10"
DURATION="30s"
VOLUME_DURATION="10m"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if k6 is installed
check_k6() {
    if ! command -v k6 &> /dev/null; then
        print_error "k6 is not installed. Please install k6 first."
        echo "Installation instructions:"
        echo "  macOS: brew install k6"
        echo "  Ubuntu: sudo apt-get install k6"
        echo "  Docker: Use the docker-compose.yml file"
        exit 1
    fi
}

# Function to check if backend is running
check_backend() {
    print_status "Checking if backend is running at $BASE_URL..."
    if curl -s --connect-timeout 5 "$BASE_URL/q/health" > /dev/null; then
        print_success "Backend is running and accessible"
    else
        print_warning "Backend health check failed. Make sure the backend is running at $BASE_URL"
        read -p "Do you want to continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
}

# Function to run load test
run_load_test() {
    print_status "Running load test with $VUS virtual users for $DURATION..."
    k6 run \
        --env BASE_URL="$BASE_URL" \
        --env VUS="$VUS" \
        --env DURATION="$DURATION" \
        load-test.js
}

# Function to run stress test
run_stress_test() {
    print_status "Running stress test..."
    k6 run \
        --env BASE_URL="$BASE_URL" \
        stress-test.js
}

# Function to run spike test
run_spike_test() {
    print_status "Running spike test..."
    k6 run \
        --env BASE_URL="$BASE_URL" \
        spike-test.js
}

# Function to run volume test
run_volume_test() {
    print_status "Running volume test for $VOLUME_DURATION..."
    k6 run \
        --env BASE_URL="$BASE_URL" \
        --env VOLUME_DURATION="$VOLUME_DURATION" \
        volume-test.js
}

# Function to run all tests
run_all_tests() {
    print_status "Running all performance tests..."
    
    print_status "1. Load Test"
    run_load_test
    
    print_status "2. Stress Test"
    run_stress_test
    
    print_status "3. Spike Test"
    run_spike_test
    
    print_status "4. Volume Test"
    run_volume_test
    
    print_success "All tests completed!"
}

# Function to run tests with Docker
run_docker_tests() {
    print_status "Running tests with Docker..."
    
    case $1 in
        "load")
            docker-compose up k6
            ;;
        "stress")
            docker-compose --profile stress up k6-stress
            ;;
        "spike")
            docker-compose --profile spike up k6-spike
            ;;
        "volume")
            docker-compose --profile volume up k6-volume
            ;;
        "all")
            docker-compose up k6
            docker-compose --profile stress up k6-stress
            docker-compose --profile spike up k6-spike
            docker-compose --profile volume up k6-volume
            ;;
        *)
            print_error "Invalid Docker test type. Use: load, stress, spike, volume, or all"
            exit 1
            ;;
    esac
}

# Function to show help
show_help() {
    echo "SSU Backend Performance Testing Script"
    echo ""
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  load              Run load test"
    echo "  stress            Run stress test"
    echo "  spike             Run spike test"
    echo "  volume            Run volume test"
    echo "  all               Run all tests"
    echo "  docker [TYPE]     Run tests with Docker (load|stress|spike|volume|all)"
    echo "  help              Show this help message"
    echo ""
    echo "Options:"
    echo "  --url URL         Backend URL (default: http://localhost:8080)"
    echo "  --vus NUMBER      Number of virtual users for load test (default: 10)"
    echo "  --duration TIME   Test duration for load test (default: 30s)"
    echo "  --volume-duration TIME   Test duration for volume test (default: 10m)"
    echo ""
    echo "Examples:"
    echo "  $0 load --vus 20 --duration 1m"
    echo "  $0 stress"
    echo "  $0 docker all"
    echo "  $0 volume --volume-duration 5m"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --url)
            BASE_URL="$2"
            shift 2
            ;;
        --vus)
            VUS="$2"
            shift 2
            ;;
        --duration)
            DURATION="$2"
            shift 2
            ;;
        --volume-duration)
            VOLUME_DURATION="$2"
            shift 2
            ;;
        load)
            COMMAND="load"
            shift
            ;;
        stress)
            COMMAND="stress"
            shift
            ;;
        spike)
            COMMAND="spike"
            shift
            ;;
        volume)
            COMMAND="volume"
            shift
            ;;
        all)
            COMMAND="all"
            shift
            ;;
        docker)
            COMMAND="docker"
            shift
            ;;
        help|--help|-h)
            show_help
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Main execution
if [[ -z "$COMMAND" ]]; then
    print_error "No command specified"
    show_help
    exit 1
fi

# Check prerequisites
if [[ "$COMMAND" != "docker" ]]; then
    check_k6
    check_backend
fi

# Execute command
case $COMMAND in
    "load")
        run_load_test
        ;;
    "stress")
        run_stress_test
        ;;
    "spike")
        run_spike_test
        ;;
    "volume")
        run_volume_test
        ;;
    "all")
        run_all_tests
        ;;
    "docker")
        run_docker_tests "$1"
        ;;
    *)
        print_error "Invalid command: $COMMAND"
        show_help
        exit 1
        ;;
esac

print_success "Performance testing completed!"
