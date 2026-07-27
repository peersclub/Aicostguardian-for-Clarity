import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { EnhancedSocketServer } from './server/socket-server-enhanced';
import { backgroundAnalyticsService } from './lib/services/background-analytics.service';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

// Create Next.js app
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('Internal server error');
    }
  });

  // Initialize Enhanced Socket.io server with Redis fallback
  const socketServer = new EnhancedSocketServer(httpServer);
  console.log('✅ Enhanced Socket.io server initialized with graceful Redis fallback');

  // Store socket server globally for API access
  (global as any).socketServer = socketServer;

  // Initialize Notification Queue
  // This ensures the queue starts processing jobs when the server starts
  import('./lib/notifications/queue.service').then(({ notificationQueue }) => {
    console.log('Notification queue initialized')
  }).catch(err => {
    console.error('Failed to initialize notification queue:', err)
  })

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> WebSocket server ready on ws://${hostname}:${port}`);

    // DISABLED: Background analytics causing extreme performance issues
    // Taking 30s-3.6hrs per run, exhausting DB connections
    // TODO: Optimize queries before re-enabling
    // backgroundAnalyticsService.start();
    // console.log('> Background analytics service started');
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');

    // Close WebSocket connections gracefully
    socketServer.getIO().close(() => {
      console.log('WebSocket server closed');
    });

    // backgroundAnalyticsService.stop(); // DISABLED - analytics service not running
    httpServer.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });

  // Also handle SIGINT (Ctrl+C)
  process.on('SIGINT', () => {
    console.log('\nSIGINT signal received: closing servers gracefully');

    socketServer.getIO().close(() => {
      console.log('WebSocket server closed');
    });

    httpServer.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });
});