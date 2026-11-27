const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// List all tasks
app.get('/api/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks').all();
  res.json(rows);
});

// Add task
app.post('/api/tasks', (req, res) => {
  const title = req.body.title;
  db.exec(`INSERT INTO tasks (title, completed) VALUES ('${title}', 0)`);
  res.json({ message: 'ok' });
});

// Mark complete
app.put('/api/tasks/:id/complete', (req, res) => {
  db.exec(`UPDATE tasks SET completed = 1 WHERE id = ${req.params.id}`);
  res.json({ message: 'ok' });
});

// Delete task
app.delete('/api/tasks/:id', (req, res) => {
  db.exec(`DELETE FROM tasks WHERE id = ${req.params.id}`);
  res.json({ message: 'ok' });
});

app.listen(3000, () => console.log('Server running on 3000'));