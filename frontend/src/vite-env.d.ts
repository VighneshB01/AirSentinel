/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  readonly VITE_FIREBASE_PROJECT_ID: string
  readonly VITE_FIREBASE_STORAGE_BUCKET: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
  readonly VITE_FIREBASE_APP_ID: string
  readonly VITE_FIREBASE_MEASUREMENT_ID: string
  readonly VITE_MAPPLS_API_KEY: string
  readonly VITE_MAPPLS_REST_API_KEY: string
  readonly VITE_WEB3_PROVIDER_URL: string
  readonly VITE_CONTRACT_ADDRESS: string
  readonly VITE_PRIVATE_KEY: string
  readonly VITE_APP_NAME: string
  readonly VITE_APP_VERSION: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_ENABLE_SIMULATION: string
  readonly VITE_DEBUG_MODE: string
  readonly VITE_LOG_LEVEL: string
  readonly VITE_CAMPUS_CENTER_LAT: string
  readonly VITE_CAMPUS_CENTER_LNG: string
  readonly VITE_CAMPUS_ZOOM_LEVEL: string
  readonly VITE_CO2_THRESHOLD_WARNING: string
  readonly VITE_CO2_THRESHOLD_DANGER: string
  readonly VITE_BATTERY_THRESHOLD_LOW: string
  readonly VITE_BATTERY_THRESHOLD_CRITICAL: string
  readonly VITE_MAP_UPDATE_INTERVAL: string
  readonly VITE_DATA_REFRESH_INTERVAL: string
  readonly VITE_ANALYTICS_REFRESH_INTERVAL: string
  readonly VITE_ENABLE_BLOCKCHAIN: string
  readonly VITE_ENABLE_GEOFENCING: string
  readonly VITE_ENABLE_ROUTE_ANALYSIS: string
  readonly VITE_ENABLE_ANALYTICS: string
  readonly VITE_ENABLE_NOTIFICATIONS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}