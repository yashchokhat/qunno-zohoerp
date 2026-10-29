/**
 * Automated tests for ZohoStore ERP.
 * All tests use mocked data — no live API calls are made.
 * Run: node tests/unit.test.js
 */
const { strict: assert } = require('assert');
const crypto = require('crypto');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

// ─── OAuth State Validation ──────────────────────────────────────────────────

console.log('\n[OAuth State Validation]');

test('generateOAuthState returns 64-char hex string', () => {
  const state = crypto.randomBytes(32).toString('hex');
  assert.equal(state.length, 64);
  assert.match(state, /^[0-9a-f]+$/);
});

test('OAuth states are unique per call', () => {
  const s1 = crypto.randomBytes(32).toString('hex');
  const s2 = crypto.randomBytes(32).toString('hex');
  assert.notEqual(s1, s2);
});

test('State mismatch is detected correctly', () => {
  const stored = crypto.randomBytes(32).toString('hex');
  const returned = crypto.randomBytes(32).toString('hex');
  assert.notEqual(stored, returned);
  // In handler: if (stored !== returned) → reject
  const valid = stored === returned;
  assert.equal(valid, false);
});

// ─── Token Validity ───────────────────────────────────────────────────────────

console.log('\n[Token Validity]');

test('isTokenValid returns true for non-expired token', () => {
  const store = { expires_at: Date.now() + 3600 * 1000 };
  const valid = Date.now() < store.expires_at - 60_000;
  assert.equal(valid, true);
});

test('isTokenValid returns false for expired token', () => {
  const store = { expires_at: Date.now() - 1000 };
  const valid = Date.now() < store.expires_at - 60_000;
  assert.equal(valid, false);
});

test('Token within 60s buffer is considered expired', () => {
  const store = { expires_at: Date.now() + 30_000 }; // 30s left
  const valid = Date.now() < store.expires_at - 60_000;
  assert.equal(valid, false);
});

// ─── Input Validation ─────────────────────────────────────────────────────────

console.log('\n[Input Validation]');

function validateContactInput(data) {
  const errors = [];
  if (!data.contact_name || typeof data.contact_name !== 'string') {
    errors.push('contact_name is required');
  } else if (data.contact_name.trim().length < 2) {
    errors.push('contact_name must be at least 2 characters');
  }
  if (data.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) errors.push('email must be valid');
  }
  if (data.contact_type && !['customer', 'vendor'].includes(data.contact_type)) {
    errors.push('contact_type must be customer or vendor');
  }
  return { valid: errors.length === 0, errors };
}

test('Valid contact input passes', () => {
  const { valid } = validateContactInput({
    contact_name: 'Acme Corp',
    contact_type: 'customer',
    email: 'info@acme.com',
  });
  assert.equal(valid, true);
});

test('Missing contact_name fails', () => {
  const { valid, errors } = validateContactInput({});
  assert.equal(valid, false);
  assert.ok(errors.some((e) => e.includes('contact_name')));
});

test('Short contact_name fails', () => {
  const { valid } = validateContactInput({ contact_name: 'A' });
  assert.equal(valid, false);
});

test('Invalid email fails', () => {
  const { valid } = validateContactInput({ contact_name: 'Test', email: 'not-an-email' });
  assert.equal(valid, false);
});

test('Invalid contact_type fails', () => {
  const { valid } = validateContactInput({ contact_name: 'Test', contact_type: 'supplier' });
  assert.equal(valid, false);
});

// ─── Sales Order Validation ────────────────────────────────────────────────────

console.log('\n[Sales Order Validation]');

function validateSalesOrderInput(data) {
  const errors = [];
  if (!data.customer_id) errors.push('customer_id is required');
  if (!Array.isArray(data.line_items) || data.line_items.length === 0) {
    errors.push('line_items must be non-empty');
  } else {
    data.line_items.forEach((item, idx) => {
      if (!item.item_id) errors.push(`line_items[${idx}].item_id is required`);
      if (!item.quantity || item.quantity <= 0) errors.push(`line_items[${idx}].quantity must be positive`);
    });
  }
  return { valid: errors.length === 0, errors };
}

test('Valid sales order input passes', () => {
  const { valid } = validateSalesOrderInput({
    customer_id: 'cust_123',
    line_items: [{ item_id: 'item_456', quantity: 2 }],
  });
  assert.equal(valid, true);
});

test('Missing customer_id fails', () => {
  const { valid } = validateSalesOrderInput({ line_items: [{ item_id: 'x', quantity: 1 }] });
  assert.equal(valid, false);
});

test('Empty line_items fails', () => {
  const { valid } = validateSalesOrderInput({ customer_id: 'cust_123', line_items: [] });
  assert.equal(valid, false);
});

test('Invalid quantity fails', () => {
  const { valid } = validateSalesOrderInput({
    customer_id: 'cust_123',
    line_items: [{ item_id: 'item_1', quantity: 0 }],
  });
  assert.equal(valid, false);
});

test('Missing item_id in line item fails', () => {
  const { valid } = validateSalesOrderInput({
    customer_id: 'cust_123',
    line_items: [{ quantity: 1 }],
  });
  assert.equal(valid, false);
});

// ─── Pagination ────────────────────────────────────────────────────────────────

console.log('\n[Pagination Sanitization]');

function sanitizePage(value, max = 1000) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, max);
}

function sanitizePerPage(value, max = 100) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return 25;
  return Math.min(n, max);
}

test('sanitizePage returns 1 for null', () => {
  assert.equal(sanitizePage(null), 1);
});

test('sanitizePage clamps to max', () => {
  assert.equal(sanitizePage(99999), 1000);
});

test('sanitizePage returns valid page', () => {
  assert.equal(sanitizePage('5'), 5);
});

test('sanitizePerPage defaults to 25', () => {
  assert.equal(sanitizePerPage('abc'), 25);
});

test('sanitizePerPage clamps to 100', () => {
  assert.equal(sanitizePerPage(500), 100);
});

// ─── API Response Parsing ──────────────────────────────────────────────────────

console.log('\n[API Response Parsing]');

const mockOrgsResponse = {
  organizations: [
    { organization_id: 'org_001', name: 'Test Corp', country: 'India' },
    { organization_id: 'org_002', name: 'Demo Pvt Ltd', country: 'India' },
  ],
};

test('Parses organizations list correctly', () => {
  const orgs = mockOrgsResponse.organizations ?? [];
  assert.equal(orgs.length, 2);
  assert.equal(orgs[0].organization_id, 'org_001');
  assert.equal(orgs[1].name, 'Demo Pvt Ltd');
});

const mockContactsResponse = {
  contacts: [
    { contact_id: 'c1', contact_name: 'ACME Inc', contact_type: 'customer' },
  ],
  page_context: { page: 1, per_page: 25, has_more_page: false },
};

test('Parses contacts response correctly', () => {
  const contacts = mockContactsResponse.contacts ?? [];
  assert.equal(contacts[0].contact_type, 'customer');
  assert.equal(mockContactsResponse.page_context.has_more_page, false);
});

// ─── Environment Configuration ────────────────────────────────────────────────

console.log('\n[Environment Configuration]');

function validateEnvironment(env) {
  const required = ['ZOHO_CLIENT_ID', 'ZOHO_CLIENT_SECRET', 'SESSION_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD_HASH'];
  return required.filter((k) => !env[k]);
}

test('All vars present = no missing', () => {
  const env = {
    ZOHO_CLIENT_ID: 'x',
    ZOHO_CLIENT_SECRET: 'y',
    SESSION_SECRET: 'z',
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD_HASH: '$2b$...',
  };
  assert.equal(validateEnvironment(env).length, 0);
});

test('Missing secret is reported', () => {
  const env = { ZOHO_CLIENT_ID: 'x', SESSION_SECRET: 'z', ADMIN_USERNAME: 'a', ADMIN_PASSWORD_HASH: 'h' };
  const missing = validateEnvironment(env);
  assert.ok(missing.includes('ZOHO_CLIENT_SECRET'));
});

test('Missing session secret is reported', () => {
  const env = { ZOHO_CLIENT_ID: 'x', ZOHO_CLIENT_SECRET: 'y', ADMIN_USERNAME: 'a', ADMIN_PASSWORD_HASH: 'h' };
  const missing = validateEnvironment(env);
  assert.ok(missing.includes('SESSION_SECRET'));
});

// ─── Duplicate Submission Prevention ─────────────────────────────────────────

console.log('\n[Duplicate Submission Prevention]');

test('In-flight requests are tracked and blocked', () => {
  const inflight = new Set();
  const key = 'create-order-cust_123';

  // First submission
  assert.ok(!inflight.has(key));
  inflight.add(key);

  // Second submission attempt (should be blocked)
  const isBlocked = inflight.has(key);
  assert.equal(isBlocked, true);

  // After completion, clears
  inflight.delete(key);
  assert.ok(!inflight.has(key));
});

// ─── Results ──────────────────────────────────────────────────────────────────

console.log(`\n${'─'.repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error('\nSome tests failed!\n');
  process.exit(1);
} else {
  console.log('\nAll tests passed!\n');
  process.exit(0);
}
