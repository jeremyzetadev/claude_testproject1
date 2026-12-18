// Entry point: starts the HTTP server. The Express app itself is built in app.js,
// so it can be imported (for example by tests) without opening a port.
import app from './app.js';
import config from './config/index.js';

app.listen(config.port, () => {
  console.log(`Grocery List server running on http://localhost:${config.port}`);
});
