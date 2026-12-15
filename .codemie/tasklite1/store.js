const fs = require('fs');
const path = require('path');

function createStore(file = path.join(__dirname, 'tasks.json')) {
  function read() {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return { nextId: 1, tasks: [] };
      throw err;
    }
    if (Array.isArray(data)) data = { tasks: data };
    const tasks = Array.isArray(data.tasks) ? data.tasks : [];
    const maxId = tasks.reduce((max, t) => Math.max(max, t.id), 0);
    return { nextId: Math.max(data.nextId || 1, maxId + 1), tasks };
  }

  function write(state) {
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
    fs.renameSync(tmp, file);
  }

  return {
    list: () => read().tasks,
    add(title) {
      const state = read();
      const task = { id: state.nextId, title, completed: 0 };
      state.tasks.push(task);
      state.nextId += 1;
      write(state);
      return task;
    },
    complete(id) {
      const state = read();
      const task = state.tasks.find(t => t.id === id);
      if (!task) return null;
      task.completed = 1;
      write(state);
      return task;
    },
    remove(id) {
      const state = read();
      const tasks = state.tasks.filter(t => t.id !== id);
      if (tasks.length === state.tasks.length) return false;
      write({ ...state, tasks });
      return true;
    }
  };
}

module.exports = { createStore };
