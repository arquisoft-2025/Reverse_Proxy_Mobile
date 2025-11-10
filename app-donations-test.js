import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// Métricas personalizadas
const responseTimeTrend = new Trend('response_time_ms');
const errorRate = new Rate('error_rate');
const throughputCounter = new Counter('total_requests');

// Configuración - IP DEL SERVIDOR
const SERVER_IP = '192.168.2.150';
const BASE_URL = `http://${SERVER_IP}:9090`;

export const options = {
  stages: [
    // FASE 1: Calentamiento
    { duration: '1m', target: 10 },
    { duration: '1m', target: 20 },
    
    // FASE 2: Carga progresiva (encontrar knee)
    { duration: '2m', target: 50 },
    { duration: '3m', target: 50 },  
    { duration: '2m', target: 100 },
    { duration: '3m', target: 100 },  
    { duration: '2m', target: 150 },
    { duration: '3m', target: 150 },  
    { duration: '2m', target: 200 },
    { duration: '3m', target: 200 }, 
    { duration: '2m', target: 250 },
    { duration: '3m', target: 250 },  
    { duration: '2m', target: 300 },
    { duration: '3m', target: 300 },  
    { duration: '2m', target: 400 },  
    { duration: '3m', target: 400 },
    { duration: '2m', target: 500 },  
    { duration: '3m', target: 500 },   
    
    // FASE 3: Recuperación
    { duration: '2m', target: 100 },
    { duration: '1m', target: 0 },
  ],
  
  thresholds: {
    http_req_duration: ['p(95)<800ms', 'p(99)<1500ms'],
    http_req_failed: ['rate<0.08'],
    error_rate: ['rate<0.05'],
  },
  
  // Configuración de red para pruebas remotas
  noConnectionReuse: false,
  userAgent: 'k6-load-test-remote/1.0',
};

// Headers comunes
const headers = {
  'Content-Type': 'application/json',
  'User-Agent': 'k6-load-test-remote',
  'Accept': 'application/json',
};

export default function () {
  const userId = `test-user-${__VU}-${__ITER}`;
  const donationId = `donation-${Date.now()}-${__VU}`;
  
  // 1. Health Check del API Gateway
  const healthRes = http.get(`${BASE_URL}/health`, { headers });
  check(healthRes, {
    'health check ok': (r) => r.status === 200,
    'health response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  // 2. Consultar donaciones (GET)
  const donationsRes = http.get(`${BASE_URL}/api/donations`, { headers });
  check(donationsRes, {
    'get donations status 200': (r) => r.status === 200,
    'get donations response reasonable': (r) => r.timings.duration < 1000,
  });
  
  // 3. Crear nueva donación (POST)
  const donationPayload = JSON.stringify({
    amount: Math.floor(Math.random() * 500) + 10,
    userId: userId,
    donationType: 'food',
    description: `Test donation from virtual user ${__VU}`,
    location: 'Test Location'
  });
  
  const createRes = http.post(`${BASE_URL}/api/donations`, donationPayload, { 
    headers: { ...headers, 'Authorization': 'Bearer test-jwt-token' } 
  });
  
  const createDonationCheck = check(createRes, {
    'create donation status 200/201': (r) => r.status === 200 || r.status === 201,
    'create donation response time < 1500ms': (r) => r.timings.duration < 1500,
  });
  
  // 4. Consultar usuarios (GET)
  const usersRes = http.get(`${BASE_URL}/api/users`, { headers });
  check(usersRes, {
    'get users status 200': (r) => r.status === 200,
  });
  
  // Registrar métricas
  responseTimeTrend.add(createRes.timings.duration);
  errorRate.add(!createDonationCheck);
  throughputCounter.add(1);
  
  // Think time simulado (comportamiento usuario real)
  sleep(Math.random() * 2 + 1);
}

export function handleSummary(data) {
  // Generar reporte automático al finalizar
  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'summary.json': JSON.stringify(data),
  };
}