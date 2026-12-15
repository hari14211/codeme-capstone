const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createApp } = require('../server');
const { createStore } = require('../store');

let server, base, file;

before(async () => {
  file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tasklite-')), 'tasks.json');
  server = createApp(createStore(file)).listen(0);
  await new Promise(r => server.once('listening', r));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

const call = (method, url, body) =>
  fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });

test('starts empty', async () => {
  assert.deepEqual(await (await call('GET', '/api/tasks')).json(), []);
});

test('create, complete, delete lifecycle', async () => {
  const created = await call('POST', '/api/tasks', { title: 'write tests' });
  assert.equal(created.status, 201);
  const task = await created.json();
  assert.deepEqual(task, { id: 1, title: 'write tests', completed: 0 });

  const done = await (await call('PUT', `/api/tasks/${task.id}/complete`)).json();
  assert.equal(done.completed, 1);
  assert.equal((await (await call('GET', '/api/tasks')).json())[0].completed, 1);

  assert.equal((await call('DELETE', `/api/tasks/${task.id}`)).status, 200);
  assert.deepEqual(await (await call('GET', '/api/tasks')).json(), []);
});

test('data persists across store instances', async () => {
  await call('POST', '/api/tasks', { title: 'persisted' });
  const reopened = createStore(file).list();
  assert.equal(reopened.at(-1).title, 'persisted');
});

test('ids are never reused after a delete', async () => {
  const a = await (await call('POST', '/api/tasks', { title: 'a' })).json();
  await call('DELETE', `/api/tasks/${a.id}`);
  const b = await (await call('POST', '/api/tasks', { title: 'b' })).json();
  assert.ok(b.id > a.id);
});

test('rejects missing or blank titles', async () => {
  for (const body of [{}, { title: '' }, { title: '   ' }, { title: 5 }]) {
    assert.equal((await call('POST', '/api/tasks', body)).status, 400);
  }
});

test('titles with SQL/HTML characters are stored verbatim', async () => {
  const title = `x'); DROP TABLE tasks;-- <script>alert(1)</script>`;
  const task = await (await call('POST', '/api/tasks', { title })).json();
  assert.equal(task.title, title);
});

test('unknown or malformed ids return 404', async () => {
  assert.equal((await call('PUT', '/api/tasks/9999/complete')).status, 404);
  assert.equal((await call('DELETE', '/api/tasks/9999')).status, 404);
  assert.equal((await call('DELETE', '/api/tasks/1%20OR%201=1')).status, 404);
  assert.equal((await call('DELETE', '/api/tasks/abc')).status, 404);
});
