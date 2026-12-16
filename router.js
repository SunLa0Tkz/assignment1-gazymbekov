const handlers = require('./handlers');
const { sendError } = require('./utils');
const { RESOURCE } = require('./config');

// For every known path: which method is handled by which function.
const ROUTES = {
  root: {
    GET: handlers.getInfo,
  },
  collection: {
    GET: handlers.listContacts,
    POST: handlers.createContact,
  },
  item: {
    GET: handlers.getContact,
    PUT: handlers.replaceContact,
    PATCH: handlers.updateContact,
    DELETE: handlers.deleteContact,
  },
};

// "/"                  -> root
// "/api/contacts"      -> collection
// "/api/contacts/:id"  -> item, params.id = the third segment
function matchPath(pathname) {
  if (pathname === '/') {
    return { methods: ROUTES.root, params: {} };
  }

  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] !== 'api' || segments[1] !== RESOURCE) {
    return null;
  }
  if (segments.length === 2) {
    return { methods: ROUTES.collection, params: {} };
  }
  if (segments.length === 3) {
    return { methods: ROUTES.item, params: { id: segments[2] } };
  }
  return null;
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const match = matchPath(url.pathname);

  if (!match) {
    sendError(res, 404, `Route ${url.pathname} not found`);
    return;
  }

  const handler = match.methods[req.method];
  if (!handler) {
    const allowed = Object.keys(match.methods).join(', ');
    sendError(res, 405, `Method ${req.method} is not allowed on ${url.pathname}`, undefined, {
      Allow: allowed,
    });
    return;
  }

  await handler({ req, res, params: match.params, query: url.searchParams });
}

module.exports = { route };
