// Builds and exports the Express app: middleware, routes and error handling.
// It doesn't listen on a port; server.js does that.
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import apiRoutes from './routes/index.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, 'pages');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(pagesDir, 'home.html'));
});

// The sent list, viewed on the server itself (its data comes from GET /api/sent).
app.get('/sent', (req, res) => {
  res.sendFile(path.join(pagesDir, 'sent.html'));
});

app.use(notFound(pagesDir));
app.use(errorHandler);

export default app;
