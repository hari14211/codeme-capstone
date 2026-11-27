async function load() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();
  const list = document.getElementById('list');
  list.innerHTML = '';
  tasks.forEach(t => {
    list.innerHTML += `<li>${t.title} ${t.completed ? '(done)' : ''}
      <button onclick="done(${t.id})">Done</button>
      <button onclick="del(${t.id})">Delete</button></li>`;
  });
}

async function addTask() {
  const title = document.getElementById('title').value;
  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  load();
}

async function done(id) { await fetch(`/api/tasks/${id}/complete`, { method: 'PUT' }); load(); }
async function del(id) { await fetch(`/api/tasks/${id}`, { method: 'DELETE' }); load(); }

load();