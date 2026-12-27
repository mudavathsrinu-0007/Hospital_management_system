export const appConfig = {
  appName: 'Smart Hospital',
  apiBaseUrl:
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
} as const;
