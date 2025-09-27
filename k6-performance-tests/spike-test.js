import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('error_rate');
const responseTime = new Trend('response_time');
const requestCount = new Counter('request_count');
const spikeRecoveryTime = new Trend('spike_recovery_time');

// Configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export const options = {
    stages: [
        { duration: '2m', target: 10 },   // Normal load
        { duration: '30s', target: 200 }, // Spike to 200 users
        { duration: '2m', target: 10 },   // Back to normal
        { duration: '30s', target: 300 }, // Another spike to 300 users
        { duration: '2m', target: 10 },   // Back to normal
        { duration: '30s', target: 400 }, // Final spike to 400 users
        { duration: '2m', target: 0 },    // Ramp down
    ],
    thresholds: {
        http_req_duration: ['p(95)<2000'], // 95% of requests must complete below 2s
        http_req_failed: ['rate<0.25'],    // Error rate must be below 25%
        error_rate: ['rate<0.25'],         // Custom error rate below 25%
        response_time: ['p(95)<2000'],     // Custom response time metric
        spike_recovery_time: ['p(95)<5000'], // Recovery time after spike
    },
};

export function setup() {
    console.log(`Starting spike test against: ${BASE_URL}`);
    console.log('This test will create sudden traffic spikes to test system recovery');
    return { baseUrl: BASE_URL };
}

export default function(data) {
    const baseUrl = data.baseUrl;
    const startTime = Date.now();
    
    // Determine test type based on current VU count
    const vuCount = __VU;
    const currentTarget = getCurrentTarget();
    
    if (currentTarget > 100) {
        // High load spike scenario
        spikeTestScenario(baseUrl);
    } else {
        // Normal load scenario
        normalLoadScenario(baseUrl);
    }
    
    const endTime = Date.now();
    spikeRecoveryTime.add(endTime - startTime);
    
    sleep(0.1); // Very short sleep during spikes
}

function getCurrentTarget() {
    // This is a simplified way to determine current target
    // In a real scenario, you might want to use more sophisticated logic
    return __ENV.TARGET || 10;
}

// Normal load scenario
function normalLoadScenario(baseUrl) {
    const endpoints = [
        '/templates',
        '/notifications',
        '/tags',
        '/game-categories'
    ];
    
    const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
    const response = http.get(`${baseUrl}${endpoint}`);
    
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    const success = check(response, {
        'normal load request completed': (r) => r.status < 500,
        'normal load response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// Spike test scenario with high concurrent requests
function spikeTestScenario(baseUrl) {
    const spikeOperations = [
        { weight: 40, func: () => spikeTestTemplates(baseUrl) },
        { weight: 30, func: () => spikeTestNotifications(baseUrl) },
        { weight: 20, func: () => spikeTestMixedEndpoints(baseUrl) },
        { weight: 10, func: () => spikeTestConcurrentRequests(baseUrl) }
    ];
    
    const random = Math.random() * 100;
    let cumulativeWeight = 0;
    
    for (const operation of spikeOperations) {
        cumulativeWeight += operation.weight;
        if (random <= cumulativeWeight) {
            operation.func();
            break;
        }
    }
}

// Spike test templates with burst requests
function spikeTestTemplates(baseUrl) {
    // Burst of template requests
    for (let i = 0; i < 5; i++) {
        const response = http.get(`${baseUrl}/templates`);
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        
        const success = check(response, {
            'spike template request completed': (r) => r.status < 500,
            'spike template response time < 3000ms': (r) => r.timings.duration < 3000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    }
    
    // Burst of template creation requests
    for (let i = 0; i < 3; i++) {
        const payload = JSON.stringify({
            name: `Spike Test Template ${Date.now()}-${i}`,
            description: 'Spike test template',
            content: 'This is a spike test template'
        });
        
        const params = {
            headers: {
                'Content-Type': 'application/json',
            },
        };
        
        const response = http.post(`${baseUrl}/templates`, payload, params);
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        
        const success = check(response, {
            'spike template creation completed': (r) => r.status < 500,
            'spike template creation response time < 3000ms': (r) => r.timings.duration < 3000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    }
}

// Spike test notifications with rapid requests
function spikeTestNotifications(baseUrl) {
    const notificationEndpoints = [
        '/notifications',
        '/notifications/latest',
        '/notifications/search?keyword=spike'
    ];
    
    // Rapid fire requests to all notification endpoints
    notificationEndpoints.forEach(endpoint => {
        for (let i = 0; i < 3; i++) {
            const response = http.get(`${baseUrl}${endpoint}`);
            requestCount.add(1);
            responseTime.add(response.timings.duration);
            
            const success = check(response, {
                'spike notification request completed': (r) => r.status < 500,
                'spike notification response time < 3000ms': (r) => r.timings.duration < 3000,
            });
            
            if (!success) {
                errorRate.add(1);
            } else {
                errorRate.add(0);
            }
        }
    });
}

// Spike test mixed endpoints
function spikeTestMixedEndpoints(baseUrl) {
    const endpoints = [
        '/templates',
        '/notifications',
        '/tags',
        '/game-categories',
        '/user-locations'
    ];
    
    // Hit all endpoints rapidly
    endpoints.forEach(endpoint => {
        const response = http.get(`${baseUrl}${endpoint}`);
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        
        const success = check(response, {
            'spike mixed endpoint completed': (r) => r.status < 500,
            'spike mixed endpoint response time < 3000ms': (r) => r.timings.duration < 3000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

// Spike test with concurrent requests
function spikeTestConcurrentRequests(baseUrl) {
    const concurrentRequests = [];
    
    // Create multiple concurrent requests
    for (let i = 0; i < 10; i++) {
        concurrentRequests.push(http.get(`${baseUrl}/templates`));
    }
    
    // Process all responses
    concurrentRequests.forEach(response => {
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        
        const success = check(response, {
            'spike concurrent request completed': (r) => r.status < 500,
            'spike concurrent response time < 3000ms': (r) => r.timings.duration < 3000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

export function teardown(data) {
    console.log('Spike test completed');
    console.log(`Total requests made: ${requestCount.values.count}`);
    console.log(`Average response time: ${responseTime.values.avg}ms`);
    console.log(`Error rate: ${errorRate.values.rate * 100}%`);
    console.log(`95th percentile response time: ${responseTime.values.p95}ms`);
    console.log(`Average spike recovery time: ${spikeRecoveryTime.values.avg}ms`);
}

