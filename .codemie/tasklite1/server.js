const express = require('express');
const path = require('path');
const { createStore } = require('./store');

function createApp(store = createStore()) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  const parseId = req => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : null;
  };

  app.get('/api/tasks', (req, res) => {
    res.json(store.list());
  });

  app.post('/api/tasks', (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) return res.status(400).json({ error: 'title is required' });
    res.status(201).json(store.add(title));
  });

  app.put('/api/tasks/:id/complete', (req, res) => {
    const id = parseId(req);
    const task = id && store.complete(id);
    if (!task) return res.status(404).json({ error: 'task not found' });
    res.json(task);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const id = parseId(req);
    if (!id || !store.remove(id)) return res.status(404).json({ error: 'task not found' });
    res.json({ message: 'ok' });
  });

  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3001;
  createApp().listen(port, () => console.log(`TaskLite running on http://localhost:${port}`));
}

module.exports = { createApp };
