/**
 * Test configuration constants
 */
export const TEST_CONFIG = {
  // Base URL for the application
  BASE_URL: 'http://localhost:4200',
  
  // Timeouts (in milliseconds)
  TIMEOUTS: {
    SHORT: 5000,
    MEDIUM: 10000,
    LONG: 30000,
    VERY_LONG: 60000
  },
  
  // Test data
  TEST_DATA: {
    VALID_USER: {
      username: 'tomas.silva',
      password: '42225045'
    },
    INVALID_USER: {
      username: 'invalid@example.com',
      password: 'wrongpassword'
    }
  },
  
  // Application routes
  ROUTES: {
    LOGIN: '/',
    SEGMENTS: '/segmentos',
    NOTIFICATIONS: '/notificaciones',
    TEMPLATES: '/plantillas',
    DASHBOARD: '/segmentos' // Using segments as dashboard for now
  },
  
  // Browser settings
  BROWSER: {
    HEADLESS: process.env.CI === 'true' || process.env.HEADLESS === 'true',
    VIEWPORT: {
      WIDTH: 1280,
      HEIGHT: 720
    }
  }
};
