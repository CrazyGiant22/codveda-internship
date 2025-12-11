// Selectors
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const categorySelect = document.getElementById('categorySelect');
const deadlineInput = document.getElementById('deadlineInput');
const prioritySelect = document.getElementById('prioritySelect');

const filterCategory = document.getElementById('filterCategory');
const filterPriority = document.getElementById('filterPriority');
const searchInput = document.getElementById('searchInput');
const sortByPriorityCheckbox = document.getElementById('sortByPriority');

const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

const darkModeToggle = document.getElementById('darkModeToggle');

// Edit modal elements
const editModal = document.getElementById('editModal');
const editTaskText = document.getElementById('editTaskText');
const editCategory = document.getElementById('editCategory');
const editDeadline = document.getElementById('editDeadline');
const editPriority = document.getElementById('editPriority');
const saveEdit = document.getElementById('saveEdit');
const cancelEdit = document.getElementById('cancelEdit');

// Sound (WebAudio) - Soft UI sounds
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playAddSound(){
  // gentle rising tone
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type='sine'; o.frequency.setValueAtTime(440, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(660, audioCtx.currentTime + 0.12);
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.18);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.18);
}
function playCompleteSound(){
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type='triangle'; o.frequency.setValueAtTime(880, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(660, audioCtx.currentTime + 0.08);
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.16);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.16);
}
function playDeleteSound(){
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type='square'; o.frequency.setValueAtTime(330, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.15);
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.2);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.2);
}

// Utilities
const STORAGE_KEY = 'todo_tasks_v2';
let tasks = []; // will load from storage
let editingId = null;

// Priority sort mapping (High first)
const priorityRank = { 'High': 3, 'Medium': 2, 'Low': 1 };

// Load settings: dark mode
if (localStorage.getItem('darkMode') === 'enabled') {
  document.body.classList.add('dark');
  darkModeToggle.textContent = '☀';
} else {
  darkModeToggle.textContent = '🌙';
}

// Event listeners
darkModeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  if (document.body.classList.contains('dark')) {
    localStorage.setItem('darkMode', 'enabled');
    darkModeToggle.textContent = '☀';
  } else {
    localStorage.removeItem('darkMode');
    darkModeToggle.textContent = '🌙';
  }
});

addBtn.addEventListener('click', handleAdd);
taskInput.addEventListener('keydown', e => { if(e.key === 'Enter') handleAdd(); });

filterCategory.addEventListener('change', renderTasks);
filterPriority.addEventListener('change', renderTasks);
searchInput.addEventListener('input', renderTasks);
sortByPriorityCheckbox.addEventListener('change', renderTasks);

// Edit modal buttons
cancelEdit.addEventListener('click', () => { closeEditModal(); });
saveEdit.addEventListener('click', saveEditTask);

// load tasks on start
loadTasks();

/* ---------- Core functions ---------- */

function handleAdd(){
  const text = taskInput.value.trim();
  if (!text) { alert('Please enter a task.'); taskInput.focus(); return; }

  const newTask = {
    id: Date.now().toString(),
    text,
    category: categorySelect.value || 'General',
    deadline: deadlineInput.value || null,
    priority: prioritySelect.value || 'Low',
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  persist();
  playAddSound();
  clearAddInputs();
  renderTasks();
}

function clearAddInputs(){
  taskInput.value = '';
  deadlineInput.value = '';
  prioritySelect.value = 'Low';
  categorySelect.value = 'General';
}

function createTaskElement(task){
  const li = document.createElement('li');
  li.className = `task priority-${task.priority}` + (task.completed ? ' completed' : '');
  li.dataset.id = task.id;

  // label left
  const left = document.createElement('div');
  left.className = 'left';
  left.innerHTML = `
    <div class="text">${escapeHtml(task.text)}</div>
    <div class="meta">
      <span>${escapeHtml(task.category)}</span>
      ${task.deadline ? ` • <time>${escapeHtml(task.deadline)}</time>` : ''}
      • <strong>${task.priority}</strong>
    </div>
  `;

  // right controls
  const right = document.createElement('div');
  right.className = 'right';
  // complete button
  const completeBtn = document.createElement('button');
  completeBtn.className = 'icon-btn icon-complete';
  completeBtn.title = task.completed ? 'Mark as incomplete' : 'Mark complete';
  completeBtn.textContent = '✓';
  completeBtn.addEventListener('click', () => toggleComplete(task.id));

  const editBtn = document.createElement('button');
  editBtn.className = 'icon-btn icon-edit';
  editBtn.title = 'Edit task';
  editBtn.textContent = '✎';
  editBtn.addEventListener('click', () => openEditModal(task.id));

  const delBtn = document.createElement('button');
  delBtn.className = 'icon-btn icon-delete';
  delBtn.title = 'Delete task';
  delBtn.textContent = '🗑';
  delBtn.addEventListener('click', () => removeTask(task.id, li));

  right.appendChild(completeBtn);
  right.appendChild(editBtn);
  right.appendChild(delBtn);

  li.appendChild(left);
  li.appendChild(right);

  // subtle hover transform
  li.addEventListener('mouseenter', () => { li.style.transform = 'translateY(-4px)'; });
  li.addEventListener('mouseleave', () => { li.style.transform = 'translateY(0)'; });

  // priority color adjustments
  if (task.priority === 'High') li.style.setProperty('--priority-color', 'var(--priority-high)');

  return li;
}

function renderTasks(){
  // Apply search + filters
  let filtered = tasks.filter(t => {
    const q = searchInput.value.trim().toLowerCase();
    const matchText = t.text.toLowerCase().includes(q);
    const matchCategory = filterCategory.value === 'All' || t.category === filterCategory.value;
    const matchPriority = filterPriority.value === 'All' || t.priority === filterPriority.value;
    return matchText && matchCategory && matchPriority;
  });

  // Optional: sort by priority (High -> Low), then by createdAt
  if (sortByPriorityCheckbox.checked) {
    filtered.sort((a,b) => {
      if (priorityRank[b.priority] !== priorityRank[a.priority]) return priorityRank[b.priority] - priorityRank[a.priority];
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
  } else {
    filtered.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest first
  }

  // clear and append
  taskList.innerHTML = '';
  filtered.forEach(t => {
    const el = createTaskElement(t);
    taskList.appendChild(el);
  });

  updateProgress();
}

function toggleComplete(id){
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.completed = !t.completed;
  persist();
  playCompleteSound();
  renderTasks();
}

function removeTask(id, liEl){
  // small animation then remove
  liEl.style.transition = 'opacity .25s ease, transform .25s ease';
  liEl.style.opacity = '0';
  liEl.style.transform = 'scale(.98) translateX(10px)';
  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    persist();
    playDeleteSound();
    renderTasks();
  }, 260);
}

/* ---------- Edit task ---------- */
function openEditModal(id){
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  editingId = id;
  editTaskText.value = t.text;
  editCategory.value = t.category;
  editDeadline.value = t.deadline || '';
  editPriority.value = t.priority;
  editModal.classList.remove('hidden');
  editModal.querySelector('.modal-card').focus();
}

function closeEditModal(){
  editingId = null;
  editModal.classList.add('hidden');
}

function saveEditTask(){
  if (!editingId) return;
  const t = tasks.find(x => x.id === editingId);
  if (!t) return;
  t.text = editTaskText.value.trim() || t.text;
  t.category = editCategory.value;
  t.deadline = editDeadline.value || null;
  t.priority = editPriority.value;
  persist();
  closeEditModal();
  renderTasks();
}

/* ---------- persistence ---------- */
function persist(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks(){
  const raw = localStorage.getItem(STORAGE_KEY);
  tasks = raw ? JSON.parse(raw) : [];
  renderTasks();
}

/* ---------- progress ---------- */
function updateProgress(){
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressFill.style.width = pct + '%';
  progressText.textContent = `${completed} / ${total} complete`;
  // optionally change gradient: more green as progress increases
}

/* ---------- helpers ---------- */
function escapeHtml(str){
  if(!str) return '';
  return str.replace(/[&<>"']/g, (m)=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

/* ---------- keyboard accessibility for modal ---------- */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!editModal.classList.contains('hidden')) closeEditModal();
  }
});

/* ---------- Save edit by Enter key inside modal text field ---------- */
editTaskText.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveEditTask(); });

/* ---------- End of script.js ---------- */

