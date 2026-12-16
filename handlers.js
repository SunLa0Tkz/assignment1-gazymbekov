const crypto = require('crypto');
const storage = require('./storage');
const { validateContact, pickContactFields } = require('./validate');
const { HttpError, sendJson, sendNoContent, parseBody } = require('./utils');
const { RESOURCE, FILTER_FIELD, STUDENT } = require('./config');

const COLLECTION_PATH = `/api/${RESOURCE}`;

function findIndexOrFail(contacts, id) {
  const index = contacts.findIndex((contact) => contact.id === id);
  if (index === -1) {
    throw new HttpError(404, `Contact with id "${id}" not found`);
  }
  return index;
}

async function readValidBody(req, options) {
  const body = await parseBody(req);
  const errors = validateContact(body, options);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }
  return pickContactFields(body);
}

async function getInfo({ res }) {
  sendJson(res, 200, {
    data: {
      ...STUDENT,
      resource: RESOURCE,
      endpoints: [
        'GET /',
        `GET ${COLLECTION_PATH}`,
        `GET ${COLLECTION_PATH}?${FILTER_FIELD}=<value>`,
        `GET ${COLLECTION_PATH}/:id`,
        `POST ${COLLECTION_PATH}`,
        `PUT ${COLLECTION_PATH}/:id`,
        `PATCH ${COLLECTION_PATH}/:id`,
        `DELETE ${COLLECTION_PATH}/:id`,
      ],
    },
  });
}

async function listContacts({ res, query }) {
  const contacts = await storage.readAll();
  const filterValue = query.get(FILTER_FIELD);

  const result =
    filterValue === null
      ? contacts
      : contacts.filter(
          (contact) =>
            typeof contact[FILTER_FIELD] === 'string' &&
            contact[FILTER_FIELD].toLowerCase() === filterValue.toLowerCase()
        );

  sendJson(res, 200, { count: result.length, data: result });
}

async function getContact({ res, params }) {
  const contacts = await storage.readAll();
  const index = findIndexOrFail(contacts, params.id);
  sendJson(res, 200, { data: contacts[index] });
}

async function createContact({ req, res }) {
  const fields = await readValidBody(req, { partial: false });
  const now = new Date().toISOString();
  const contact = { id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now };

  const contacts = await storage.readAll();
  contacts.push(contact);
  await storage.writeAll(contacts);

  sendJson(res, 201, { data: contact }, { Location: `${COLLECTION_PATH}/${contact.id}` });
}

// PUT replaces every field: optional fields that are not sent are removed.
async function replaceContact({ req, res, params }) {
  const contacts = await storage.readAll();
  const index = findIndexOrFail(contacts, params.id);
  const fields = await readValidBody(req, { partial: false });

  const { id, createdAt } = contacts[index];
  contacts[index] = { id, ...fields, createdAt, updatedAt: new Date().toISOString() };
  await storage.writeAll(contacts);

  sendJson(res, 200, { data: contacts[index] });
}

// PATCH changes only the fields that were sent.
async function updateContact({ req, res, params }) {
  const contacts = await storage.readAll();
  const index = findIndexOrFail(contacts, params.id);
  const fields = await readValidBody(req, { partial: true });

  contacts[index] = { ...contacts[index], ...fields, updatedAt: new Date().toISOString() };
  await storage.writeAll(contacts);

  sendJson(res, 200, { data: contacts[index] });
}

async function deleteContact({ res, params }) {
  const contacts = await storage.readAll();
  const index = findIndexOrFail(contacts, params.id);

  contacts.splice(index, 1);
  await storage.writeAll(contacts);

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listContacts,
  getContact,
  createContact,
  replaceContact,
  updateContact,
  deleteContact,
};
