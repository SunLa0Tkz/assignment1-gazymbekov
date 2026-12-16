const http = require('http');
const { PORT } = require('./config');
const { route } = require('./router');
const { ensureDataFile } = require('./storage');
const { HttpError, sendError } = require('./utils');

// 'finish' fires after the last byte of the response is handed to the OS,
// so the final status code and the full duration are known here.
function logRequest(req, res) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(
      `[${new Date(startedAt).toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });
}

function handleError(err, res) {
  if (res.headersSent) {
    res.end();
    return;
  }
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details);
    return;
  }
  // Unexpected error: full details go to the server console, never to the client.
  console.error(err);
  sendError(res, 500, 'Internal server error');
}

async function handleRequest(req, res) {
  logRequest(req, res);
  try {
    await route(req, res);
  } catch (err) {
    handleError(err, res);
  }
}

async function start() {
  await ensureDataFile();
  const server = http.createServer(handleRequest);
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start the server:', err);
  process.exit(1);
});
