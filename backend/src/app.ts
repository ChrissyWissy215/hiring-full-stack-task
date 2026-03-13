import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import methodOverride from 'method-override';
import routes from './routes';
import { errorHandler } from '$middleware/error-handler';
import { authMiddleware } from '$middleware/auth.middleware';

export const app: Express = express();

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Lets you use HTTP verbs such as PUT or DELETE
// in places where the client doesn't support it
app.use(methodOverride());

// NOTIFICATION_REVIEW [URGENT|Security]: `origin: true` reflects the request's Origin header back,
// allowing ANY origin to make credentialed requests. This effectively disables CORS protection.
// Replace with an explicit allowlist of trusted origins (e.g., `origin: ['http://localhost:3002']`),
// or use an env-driven configuration for different environments.
app.use(cors({
  origin: true,
  credentials: true,
}));

// Enable cookies
app.use(cookieParser());

// Authentication middleware (applies to all /api routes)
app.use('/api', authMiddleware);

// NOTIFICATION_REVIEW [HIGH|Security]: No rate-limiting middleware is applied. All API routes
// are vulnerable to brute-force and denial-of-service attacks. Consider adding `express-rate-limit`
// with appropriate thresholds per endpoint.

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Must be registered AFTER all routes
app.use(errorHandler);
