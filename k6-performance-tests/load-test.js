import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('error_rate');
const responseTime = new Trend('response_time');
const requestCount = new Counter('request_count');

// Configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const VUS = __ENV.VUS || 10;
const DURATION = __ENV.DURATION || '30s';

// Test data
const testData = {
    templates: {
        name: 'Test Template',
        description: 'Performance test template',
        content: 'This is a test template for performance testing'
    },
    tags: {
        name: 'Test Tag',
        description: 'Performance test tag'
    },
    notifications: {
        title: 'Performance Test Notification',
        message: 'This is a test notification for performance testing',
        type: 'INFO'
    }
};

export const options = {
    stages: [
        { duration: '5s', target: 5 },   // Ramp up
        { duration: DURATION, target: VUS }, // Stay at target
        { duration: '5s', target: 0 },   // Ramp down
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
        http_req_failed: ['rate<0.1'],    // Error rate must be below 10%
        error_rate: ['rate<0.1'],         // Custom error rate below 10%
        response_time: ['p(95)<500'],     // Custom response time metric
    },
};

export function setup() {
    console.log(`Starting performance test against: ${BASE_URL}`);
    console.log(`Virtual Users: ${VUS}, Duration: ${DURATION}`);
    return { baseUrl: BASE_URL };
}

export default function(data) {
    const baseUrl = data.baseUrl;
    
    // Test different endpoints with different weights
    const endpointTests = [
        { weight: 30, func: testTemplatesEndpoints },
        { weight: 25, func: testNotificationsEndpoints },
        { weight: 20, func: testTagsEndpoints },
        { weight: 15, func: testGameCategoriesEndpoints },
        { weight: 10, func: testUserLocationsEndpoints }
    ];
    
    // Weighted random selection of endpoint tests
    const random = Math.random() * 100;
    let cumulativeWeight = 0;
    
    for (const test of endpointTests) {
        cumulativeWeight += test.weight;
        if (random <= cumulativeWeight) {
            test.func(baseUrl);
            break;
        }
    }
    
    sleep(1); // Wait 1 second between requests
}

// Template endpoints testing
function testTemplatesEndpoints(baseUrl) {
    // GET /templates
    let response = http.get(`${baseUrl}/templates`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    let success = check(response, {
        'templates list status is 200': (r) => r.status === 200,
        'templates list response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
    
    // POST /templates
    const payload = JSON.stringify(testData.templates);
    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    response = http.post(`${baseUrl}/templates`, payload, params);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    success = check(response, {
        'template creation status is 201': (r) => r.status === 201,
        'template creation response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// Notifications endpoints testing
function testNotificationsEndpoints(baseUrl) {
    // GET /notifications
    let response = http.get(`${baseUrl}/notifications`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    let success = check(response, {
        'notifications list status is 200': (r) => r.status === 200,
        'notifications list response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
    
    // GET /notifications/latest
    response = http.get(`${baseUrl}/notifications/latest`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    success = check(response, {
        'latest notifications status is 200': (r) => r.status === 200,
        'latest notifications response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// Tags endpoints testing
function testTagsEndpoints(baseUrl) {
    // GET /tags
    const response = http.get(`${baseUrl}/tags`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    const success = check(response, {
        'tags list status is 200': (r) => r.status === 200,
        'tags list response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// Game Categories endpoints testing
function testGameCategoriesEndpoints(baseUrl) {
    // GET /game-categories
    const response = http.get(`${baseUrl}/game-categories`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    const success = check(response, {
        'game categories list status is 200': (r) => r.status === 200,
        'game categories list response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

// User Locations endpoints testing
function testUserLocationsEndpoints(baseUrl) {
    // GET /user-locations
    const response = http.get(`${baseUrl}/user-locations`);
    requestCount.add(1);
    responseTime.add(response.timings.duration);
    
    const success = check(response, {
        'user locations list status is 200': (r) => r.status === 200,
        'user locations list response time < 1000ms': (r) => r.timings.duration < 1000,
    });
    
    if (!success) {
        errorRate.add(1);
    } else {
        errorRate.add(0);
    }
}

export function teardown(data) {
    console.log('Performance test completed');
    console.log(`Total requests made: ${requestCount.values.count}`);
    console.log(`Average response time: ${responseTime.values.avg}ms`);
    console.log(`Error rate: ${errorRate.values.rate * 100}%`);
}
