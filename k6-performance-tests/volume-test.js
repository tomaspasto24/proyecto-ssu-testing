import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('error_rate');
const responseTime = new Trend('response_time');
const requestCount = new Counter('request_count');
const dataVolume = new Gauge('data_volume');
const throughput = new Counter('throughput');

// Configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const VOLUME_DURATION = __ENV.VOLUME_DURATION || '10m';

export const options = {
    stages: [
        { duration: '1m', target: 50 },   // Ramp up to 50 users
        { duration: VOLUME_DURATION, target: 50 }, // Maintain 50 users for volume testing
        { duration: '1m', target: 0 },    // Ramp down
    ],
    thresholds: {
        http_req_duration: ['p(95)<800'], // 95% of requests must complete below 800ms
        http_req_failed: ['rate<0.1'],    // Error rate must be below 10%
        error_rate: ['rate<0.1'],         // Custom error rate below 10%
        response_time: ['p(95)<800'],     // Custom response time metric
        throughput: ['count>10000'],      // Minimum 10k requests during test
    },
};

export function setup() {
    console.log(`Starting volume test against: ${BASE_URL}`);
    console.log(`Volume test duration: ${VOLUME_DURATION}`);
    console.log('This test will maintain steady load to test system stability over time');
    return { baseUrl: BASE_URL };
}

export default function(data) {
    const baseUrl = data.baseUrl;
    
    // Volume test scenarios with different data sizes
    const volumeTests = [
        { weight: 35, func: () => volumeTestSmallData(baseUrl) },
        { weight: 30, func: () => volumeTestMediumData(baseUrl) },
        { weight: 20, func: () => volumeTestLargeData(baseUrl) },
        { weight: 15, func: () => volumeTestMixedData(baseUrl) }
    ];
    
    const random = Math.random() * 100;
    let cumulativeWeight = 0;
    
    for (const test of volumeTests) {
        cumulativeWeight += test.weight;
        if (random <= cumulativeWeight) {
            test.func();
            break;
        }
    }
    
    sleep(0.5); // Short sleep for continuous load
}

// Volume test with small data payloads
function volumeTestSmallData(baseUrl) {
    const endpoints = [
        '/tags',
        '/game-categories',
        '/user-locations',
        '/betstatus'
    ];
    
    endpoints.forEach(endpoint => {
        const response = http.get(`${baseUrl}${endpoint}`);
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        throughput.add(1);
        
        // Track data volume
        const responseSize = response.body ? response.body.length : 0;
        dataVolume.add(responseSize);
        
        const success = check(response, {
            'small data request completed': (r) => r.status < 500,
            'small data response time < 1000ms': (r) => r.timings.duration < 1000,
            'small data response size > 0': (r) => r.body && r.body.length > 0,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

// Volume test with medium data payloads
function volumeTestMediumData(baseUrl) {
    // Test templates endpoint (medium data)
    const response = http.get(`${baseUrl}/templates`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    throughput.add(1);
    
    const responseSize = response.body ? response.body.length : 0;
    dataVolume.add(responseSize);
    
    const success = check(response, {
        'medium data request completed': (r) => r.status < 500,
        'medium data response time < 1000ms': (r) => r.timings.duration < 1000,
        'medium data response size > 0': (r) => r.body && r.body.length > 0,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
    
    // Test notifications endpoint (medium data)
    const notificationResponse = http.get(`${baseUrl}/notifications`);
    requestCount.add(1);
    responseTime.add(notificationResponse.timings.duration);
    throughput.add(1);
    
    const notificationResponseSize = notificationResponse.body ? notificationResponse.body.length : 0;
    dataVolume.add(notificationResponseSize);
    
    const notificationSuccess = check(notificationResponse, {
        'medium data notification request completed': (r) => r.status < 500,
        'medium data notification response time < 1000ms': (r) => r.timings.duration < 1000,
        'medium data notification response size > 0': (r) => r.body && r.body.length > 0,
    });
    
    if (!notificationSuccess) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// Volume test with large data payloads
function volumeTestLargeData(baseUrl) {
    // Create large data payloads for testing
    const largeTemplate = {
        name: 'Volume Test Template',
        description: 'This is a large template for volume testing with extensive content',
        content: generateLargeContent(1000) // 1000 characters
    };
    
    const largeNotification = {
        title: 'Volume Test Notification',
        message: generateLargeContent(500), // 500 characters
        type: 'INFO',
        metadata: generateLargeMetadata(2000) // 2000 characters
    };
    
    // Test large template creation
    const templatePayload = JSON.stringify(largeTemplate);
    const templateParams = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    const templateResponse = http.post(`${baseUrl}/templates`, templatePayload, templateParams);
    requestCount.add(1);
    responseTime.add(templateResponse.timings.duration);
    throughput.add(1);
    
    const templatePayloadSize = templatePayload.length;
    dataVolume.add(templatePayloadSize);
    
    const templateSuccess = check(templateResponse, {
        'large data template creation completed': (r) => r.status < 500,
        'large data template response time < 1500ms': (r) => r.timings.duration < 1500,
    });
    
    if (!templateSuccess) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
    
    // Test large notification creation
    const notificationPayload = JSON.stringify(largeNotification);
    const notificationParams = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    const notificationResponse = http.post(`${baseUrl}/notifications`, notificationPayload, notificationParams);
    requestCount.add(1);
    responseTime.add(notificationResponse.timings.duration);
    throughput.add(1);
    
    const notificationPayloadSize = notificationPayload.length;
    dataVolume.add(notificationPayloadSize);
    
    const notificationSuccess = check(notificationResponse, {
        'large data notification creation completed': (r) => r.status < 500,
        'large data notification response time < 1500ms': (r) => r.timings.duration < 1500,
    });
    
    if (!notificationSuccess) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// Volume test with mixed data sizes
function volumeTestMixedData(baseUrl) {
    const mixedOperations = [
        () => http.get(`${baseUrl}/tags`), // Small data
        () => http.get(`${baseUrl}/templates`), // Medium data
        () => {
            const largePayload = JSON.stringify({
                name: 'Mixed Volume Test',
                description: generateLargeContent(300),
                content: generateLargeContent(800)
            });
            return http.post(`${baseUrl}/templates`, largePayload, {
                headers: { 'Content-Type': 'application/json' }
            });
        }, // Large data
        () => http.get(`${baseUrl}/notifications/latest`) // Small data
    ];
    
    mixedOperations.forEach(operation => {
        const response = operation();
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        throughput.add(1);
        
        const responseSize = response.body ? response.body.length : 0;
        dataVolume.add(responseSize);
        
        const success = check(response, {
            'mixed data operation completed': (r) => r.status < 500,
            'mixed data response time < 1200ms': (r) => r.timings.duration < 1200,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

// Helper function to generate large content
function generateLargeContent(size) {
    const baseText = 'This is volume test content. ';
    const repetitions = Math.ceil(size / baseText.length);
    return baseText.repeat(repetitions).substring(0, size);
}

// Helper function to generate large metadata
function generateLargeMetadata(size) {
    const metadata = {
        timestamp: Date.now(),
        source: 'volume-test',
        description: generateLargeContent(size - 100),
        tags: ['volume', 'test', 'performance'],
        metrics: {
            load: 'high',
            duration: 'extended',
            type: 'volume-testing'
        }
    };
    
    return JSON.stringify(metadata);
}

export function teardown(data) {
    console.log('Volume test completed');
    console.log(`Total requests made: ${requestCount.values.count}`);
    console.log(`Total throughput: ${throughput.values.count} requests`);
    console.log(`Average response time: ${responseTime.values.avg}ms`);
    console.log(`Error rate: ${errorRate.values.rate * 100}%`);
    console.log(`95th percentile response time: ${responseTime.values.p95}ms`);
    console.log(`Total data volume processed: ${dataVolume.values.max} bytes`);
    console.log(`Average data volume per request: ${dataVolume.values.avg} bytes`);
}

