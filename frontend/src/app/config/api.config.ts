export const API_BASE_URL =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:8081/BloodDonorConnect'
    : '/BloodDonorConnect';