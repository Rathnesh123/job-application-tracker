const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { app } = require('../server');
const Application = require('../models/Application');

let server;
let baseUrl;
let dbAvailable = false;

/**
 * Small helper using native fetch (Node 18+) to call the running test server.
 */
const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json();
  return { status: response.status, data };
};

before(async () => {
  // Start Express app on an ephemeral port (0)
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;

  // Try connecting to a test database if configured (or local MONGODB_URI)
  const testUri = process.env.TEST_MONGODB_URI || process.env.MONGODB_URI;
  if (testUri) {
    try {
      await mongoose.connect(testUri, { serverSelectionTimeoutMS: 2000 });
      dbAvailable = true;
    } catch {
      dbAvailable = false;
      console.warn(
        '[INFO] MongoDB is not reachable. Validation/error tests will run; CRUD database tests will be skipped.'
      );
    }
  } else {
    console.warn(
      '[INFO] No TEST_MONGODB_URI or MONGODB_URI found. Validation/error tests will run; CRUD database tests will be skipped.'
    );
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('API Health, Validation & Error Handling', () => {
  it('GET /api/health returns 200 and server status', async () => {
    const res = await apiRequest('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.status, 'ok');
  });

  it('GET /api/nonexistent returns 404 JSON error', async () => {
    const res = await apiRequest('/api/nonexistent');
    assert.equal(res.status, 404);
    assert.equal(res.data.success, false);
    assert.match(res.data.message, /Route not found/i);
  });

  it('GET /api/applications/:id rejects invalid MongoDB ObjectId with 400', async () => {
    const res = await apiRequest('/api/applications/invalid-id-123');
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
    assert.match(res.data.message, /Invalid application ID/i);
  });

  it('PUT /api/applications/:id rejects invalid MongoDB ObjectId with 400', async () => {
    const res = await apiRequest('/api/applications/not-an-id', {
      method: 'PUT',
      body: JSON.stringify({ status: 'Shortlisted' }),
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
  });

  it('DELETE /api/applications/:id rejects invalid MongoDB ObjectId with 400', async () => {
    const res = await apiRequest('/api/applications/not-an-id', {
      method: 'DELETE',
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
  });

  it('POST /api/applications rejects missing required fields with 400', async () => {
    const res = await apiRequest('/api/applications', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
    assert.ok(res.data.errors.companyName);
    assert.ok(res.data.errors.jobRole);
    assert.ok(res.data.errors.jobType);
    assert.ok(res.data.errors.status);
  });

  it('POST /api/applications rejects invalid enum values and bad URLs with 400', async () => {
    const res = await apiRequest('/api/applications', {
      method: 'POST',
      body: JSON.stringify({
        companyName: 'Acme Corp',
        jobRole: 'Developer',
        jobType: 'Part-time',
        status: 'Waiting',
        applicationLink: 'ftp://invalid-link.com',
      }),
    });
    assert.equal(res.status, 400);
    assert.ok(res.data.errors.jobType);
    assert.ok(res.data.errors.status);
    assert.ok(res.data.errors.applicationLink);
  });

  it('POST /api/applications rejects malformed JSON syntax with 400', async () => {
    const response = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"companyName": bad-json}',
    });
    const data = await response.json();
    assert.equal(response.status, 400);
    assert.equal(data.success, false);
    assert.match(data.message, /Invalid JSON/i);
  });
});

describe('Application CRUD Lifecycle (requires MongoDB)', () => {
  const createdIds = [];

  after(async () => {
    if (dbAvailable && createdIds.length > 0) {
      await Application.deleteMany({ _id: { $in: createdIds } });
    }
  });

  it('supports POST -> GET -> search/filter -> PUT -> DELETE workflow', async (t) => {
    if (!dbAvailable) {
      t.skip('MongoDB is not reachable in this environment.');
      return;
    }

    const uniqueCompany = `TestLabs_${Date.now()}`;

    // 1. CREATE
    const createRes = await apiRequest('/api/applications', {
      method: 'POST',
      body: JSON.stringify({
        companyName: uniqueCompany,
        jobRole: 'Software Developer Intern',
        jobType: 'Internship',
        location: 'Bengaluru',
        applicationDate: '2026-12-15',
        status: 'Applied',
        jobDescription: 'Build MERN stack applications.',
        applicationLink: 'https://example.com/jobs/1',
        notes: 'Initial application submitted.',
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.data.success, true);
    const createdId = createRes.data.data._id;
    createdIds.push(createdId);
    assert.equal(createRes.data.data.companyName, uniqueCompany);
    assert.ok(createRes.data.data.createdAt);
    assert.ok(createRes.data.data.updatedAt);

    // 2. READ SINGLE
    const getOneRes = await apiRequest(`/api/applications/${createdId}`);
    assert.equal(getOneRes.status, 200);
    assert.equal(getOneRes.data.data._id, createdId);

    // 3. SEARCH & FILTER
    const searchRes = await apiRequest(
      `/api/applications?search=${encodeURIComponent(uniqueCompany)}&status=Applied&jobType=Internship&sortBy=date_desc`
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.data.count, 1);
    assert.equal(searchRes.data.data[0]._id, createdId);

    // 4. STATS
    const statsRes = await apiRequest('/api/applications/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.data.success, true);
    assert.ok(statsRes.data.data.total >= 1);

    // 5. UPDATE
    const updateRes = await apiRequest(`/api/applications/${createdId}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: 'Interview Scheduled',
        notes: 'HR call completed.',
      }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.data.status, 'Interview Scheduled');
    assert.equal(updateRes.data.data.notes, 'HR call completed.');

    // 6. DELETE
    const deleteRes = await apiRequest(`/api/applications/${createdId}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.data.success, true);

    // 7. CONFIRM DELETED (404)
    const afterDeleteRes = await apiRequest(`/api/applications/${createdId}`);
    assert.equal(afterDeleteRes.status, 404);
  });
});

describe('Assignments API Validation & CRUD', () => {
  it('POST /api/assignments rejects missing title with 400', async () => {
    const res = await apiRequest('/api/assignments', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
    assert.ok(res.data.errors.title);
  });

  it('GET /api/assignments/:id rejects invalid ObjectId with 400', async () => {
    const res = await apiRequest('/api/assignments/bad-id');
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
  });

  it('supports POST -> GET -> PUT -> DELETE assignment workflow', async (t) => {
    if (!dbAvailable) {
      t.skip('MongoDB is not reachable in this environment.');
      return;
    }

    const createRes = await apiRequest('/api/assignments', {
      method: 'POST',
      body: JSON.stringify({
        title: `Test Assignment ${Date.now()}`,
        companyName: 'TestCorp',
        category: 'Coding Assignment',
        priority: 'High',
        status: 'Pending',
      }),
    });
    assert.equal(createRes.status, 201);
    const id = createRes.data.data._id;

    const getRes = await apiRequest(`/api/assignments/${id}`);
    assert.equal(getRes.status, 200);

    const putRes = await apiRequest(`/api/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Submitted' }),
    });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.data.data.status, 'Submitted');

    const delRes = await apiRequest(`/api/assignments/${id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);
  });
});
