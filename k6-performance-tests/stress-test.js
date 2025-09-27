import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

const errorRate = new Rate('error_rate');
const responseTime = new Trend('response_time');
const requestCount = new Counter('request_count');
const throughput = new Counter('throughput');

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export const options = {
    stages: [
        { duration: '2m', target: 20 },
        { duration: '5m', target: 50 },  
        { duration: '10m', target: 100 },
        { duration: '5m', target: 100 },
        { duration: '2m', target: 0 },
    ],
    thresholds: {
        http_req_duration: ['p(95)<1000'],
        http_req_failed: ['rate<0.15'],
        error_rate: ['rate<0.15'],
        response_time: ['p(95)<1000'],
    },
};

export function setup() {
    console.log(`Starting stress test against: ${BASE_URL}`);
    console.log('This test will gradually increase load to find breaking point');
    return { baseUrl: BASE_URL };
}

export default function(data) {
    const baseUrl = data.baseUrl;
    
    const stressTests = [
        { weight: 40, func: stressTestTemplates },
        { weight: 30, func: stressTestNotifications },
        { weight: 20, func: stressTestConcurrentOperations },
        { weight: 10, func: stressTestMixedEndpoints }
    ];
    
    const random = Math.random() * 100;
    let cumulativeWeight = 0;
    
    for (const test of stressTests) {
        cumulativeWeight += test.weight;
        if (random <= cumulativeWeight) {
            test.func(baseUrl);
            break;
        }
    }
    
    sleep(0.5);
}

function stressTestTemplates(baseUrl) {
    const promises = [];
    
    for (let i = 0; i < 3; i++) {
        promises.push(http.getAsync(`${baseUrl}/templates`));
    }
    
    for (let i = 0; i < 2; i++) {
        const payload = JSON.stringify({
            name: `Stress Test Template ${Date.now()}-${i}`,
            description: 'Stress test template',
            content: 'This is a stress test template'
        });
        
        const params = {
            headers: {
                'Content-Type': 'application/json',
            },
        };
        
        promises.push(http.postAsync(`${baseUrl}/templates`, payload, params));
    }
    
    const responses = Promise.all(promises);
    
    responses.forEach(response => {
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        throughput.add(1);
        
        const success = check(response, {
            'stress template request completed': (r) => r.status < 500,
            'stress template response time < 2000ms': (r) => r.timings.duration < 2000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

function stressTestNotifications(baseUrl) {
    const endpoints = [
        '/notifications',
        '/notifications/latest',
        '/notifications/search?keyword=test'
    ];
    
    endpoints.forEach(endpoint => {
        const response = http.get(`${baseUrl}${endpoint}`);
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        throughput.add(1);
        
        const success = check(response, {
            'stress notification request completed': (r) => r.status < 500,
            'stress notification response time < 2000ms': (r) => r.timings.duration < 2000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

function stressTestConcurrentOperations(baseUrl) {
    const endpoints = [
        '/templates',
        '/notifications',
        '/tags',
        '/game-categories',
        '/user-locations'
    ];
    
    endpoints.forEach(endpoint => {
        const response = http.get(`${baseUrl}${endpoint}`);
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        throughput.add(1);
        
        const success = check(response, {
            'concurrent operation completed': (r) => r.status < 500,
            'concurrent operation response time < 2000ms': (r) => r.timings.duration < 2000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

function stressTestMixedEndpoints(baseUrl) {
    const operations = [
        () => http.get(`${baseUrl}/templates`),
        () => http.get(`${baseUrl}/notifications`),
        () => http.get(`${baseUrl}/tags`),
        () => {
            const payload = JSON.stringify({
                name: `Mixed Test ${Date.now()}`,
                description: 'Mixed stress test'
            });
            return http.post(`${baseUrl}/tags`, payload, {
                headers: { 'Content-Type': 'application/json' }
            });
        }
    ];
    
    operations.forEach(operation => {
        const response = operation();
        requestCount.add(1);
        responseTime.add(response.timings.duration);
        throughput.add(1);
        
        const success = check(response, {
            'mixed operation completed': (r) => r.status < 500,
            'mixed operation response time < 2000ms': (r) => r.timings.duration < 2000,
        });
        
        if (!success) {
            errorRate.add(1);
        } else {
            errorRate.add(0);
        }
    });
}

export function teardown(data) {
    console.log('Stress test completed');
    console.log(`Total requests made: ${requestCount.values.count}`);
    console.log(`Total throughput: ${throughput.values.count} requests`);
    console.log(`Average response time: ${responseTime.values.avg}ms`);
    console.log(`Error rate: ${errorRate.values.rate * 100}%`);
    console.log(`95th percentile response time: ${responseTime.values.p95}ms`);
}

