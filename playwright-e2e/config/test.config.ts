export const TEST_CONFIG = {
  BASE_URL: 'http://localhost:4200',
  TIMEOUTS: {
    SHORT: 5000,
    MEDIUM: 10000,
    LONG: 30000,
    VERY_LONG: 60000
  },
  TEST_DATA: {
    VALID_USER: {
      username: 'tomas.silva',
      password: 'test123'
    },
    INVALID_USER: {
      username: 'invalid@example.com',
      password: 'wrongpassword'
    }
  },
  ROUTES: {
    LOGIN: '/',
    SEGMENTS: '/segmentos',
    NOTIFICATIONS: '/notificaciones',
    TEMPLATES: '/plantillas',
    DASHBOARD: '/segmentos' // Using segments as dashboard for now
  },
  BROWSER: {
    HEADLESS: process.env.CI === 'true' || process.env.HEADLESS === 'true',
    VIEWPORT: {
      WIDTH: 1280,
      HEIGHT: 720
    }
  }
};
