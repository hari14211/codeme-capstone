async function load() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();
  const list = document.getElementById('list');
  list.replaceChildren();
  tasks.forEach(t => {
    const li = document.createElement('li');
    li.append(t.completed ? `${t.title} (done)` : t.title);
    const doneBtn = document.createElement('button');
    doneBtn.textContent = 'Done';
    doneBtn.onclick = () => done(t.id);
    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.onclick = () => del(t.id);
    li.append(' ', doneBtn, ' ', delBtn);
    list.append(li);
  });
}

async function addTask() {
  const input = document.getElementById('title');
  const title = input.value.trim();
  if (!title) return;
  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  input.value = '';
  load();
}

async function done(id) { await fetch(`/api/tasks/${id}/complete`, { method: 'PUT' }); load(); }
async function del(id) { await fetch(`/api/tasks/${id}`, { method: 'DELETE' }); load(); }

load();
