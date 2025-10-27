import cors from 'cors';

/**
 * CORS configuration for Firebase Cloud Functions
 */
export const corsHandler = cors({
  origin: [
    'http://localhost:5173', // Vite dev server
    'http://localhost:5000', // Firebase hosting emulator
    'https://airsentinel-web.firebaseapp.com', // Production domain
    'https://airsentinel-web.web.app' // Production domain
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
});

/**
 * Wrapper to handle CORS for HTTP functions
 * @param handler - Function handler
 * @returns CORS-enabled handler
 */
export function withCors(handler: (req: any, res: any) => Promise<void>) {
  return (req: any, res: any) => {
    return corsHandler(req, res, () => handler(req, res));
  };
}