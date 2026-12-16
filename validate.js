const GROUPS = ['family', 'friends', 'work'];

// One rule per field of variant 8 (Contacts). `check` returns an error message or null.
const RULES = {
  name: {
    required: true,
    check: (value) =>
      typeof value === 'string' && value.trim() !== '' ? null : 'name must be a non-empty string',
  },
  email: {
    required: true,
    check: (value) => {
      if (typeof value !== 'string') return 'email must be a string';
      if (!value.includes('@')) return 'email must contain "@"';
      return null;
    },
  },
  phone: {
    required: false,
    check: (value) => (typeof value === 'string' ? null : 'phone must be a string'),
  },
  group: {
    required: false,
    check: (value) => (GROUPS.includes(value) ? null : `group must be one of: ${GROUPS.join(', ')}`),
  },
};

const FIELDS = Object.keys(RULES);

// partial = false for POST and PUT (every rule applies),
// partial = true for PATCH (only the fields that were sent are checked).
function validateContact(body, { partial = false } = {}) {
  const errors = [];
  for (const field of FIELDS) {
    const value = body[field];
    if (value === undefined) {
      if (RULES[field].required && !partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const error = RULES[field].check(value);
    if (error) {
      errors.push(error);
    }
  }
  return errors;
}

// Keeps only the fields of the variant, so id, createdAt, updatedAt and unknown keys are dropped.
function pickContactFields(body) {
  const contact = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) {
      contact[field] = body[field];
    }
  }
  return contact;
}

module.exports = { validateContact, pickContactFields };
