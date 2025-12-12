// === ИНИЦИАЛИЗАЦИЯ ===
const columns = document.querySelectorAll('.column');
let boardData = JSON.parse(localStorage.getItem('kanbanData')) || {
  todo: [],
  'in-progress': [],
  done: [],
};

// Нормализация приоритета -> 'high' | 'medium' | 'low'
function normalizePriority(value) {
  const v = String(value || '').trim().toLowerCase();

  // Русские полные/сокращенные + англ
  if (['высокий', 'выс', 'в', 'high', 'h'].includes(v)) return 'high';
  if (['средний', 'сред', 'с', 'medium', 'med', 'm'].includes(v)) return 'medium';
  if (['низкий', 'низ', 'н', 'low', 'l'].includes(v)) return 'low';

  // дефолт если ввели мусор
  return 'medium';
}

// Человечный текст для бейджа
function priorityLabel(level) {
  return level === 'high' ? 'Высокий приоритет'
       : level === 'low'  ? 'Низкий приоритет'
       : 'Средний приоритет';
}

// === РЕНДЕР ЗАДАЧ ===
function renderBoard() {
  columns.forEach(column => {
    const status = column.dataset.status;
    const taskList = column.querySelector('.task-list');
    taskList.innerHTML = '';

    boardData[status].forEach((task, index) => {
      const level = normalizePriority(task.priority);
      const el = document.createElement('article');
      el.className = 'task kanban';
      el.draggable = true;
      el.dataset.index = index;
      el.innerHTML = `
        <h3 class="task__title">${escapeHtml(task.title)}</h3>
        ${task.desc ? `<p class="task__desc">${escapeHtml(task.desc)}</p>` : ''}
        <footer class="task__footer">
          <span class="task__label ${level}">${priorityLabel(level)}</span>
          <time class="task__date">${task.deadline ? escapeHtml(task.deadline) : ''}</time>
        </footer>
      `;
      addDragEvents(el);
      taskList.appendChild(el);
    });

    updateCount(column);
  });
  //временное решение: localStorage.setItem('kanbanData', JSON.stringify(boardData));
  saveBoard();
}

// Примитивная экранировка на всякий случай
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


// === СОХРАНЕНИЕ ===
function saveBoard() {
  localStorage.setItem('kanbanData', JSON.stringify(boardData));
}

// === ДОБАВЛЕНИЕ ЗАДАЧ ===
document.querySelectorAll('.add-task').forEach(btn => {
  btn.addEventListener('click', () => {
    const column = btn.closest('.column');
    const status = column.dataset.status;

    const title = prompt('Введите название задачи:');
    if (!title) return;

    const desc = prompt('Описание (по желанию):') || '';
    const priorityInput = prompt('Приоритет (Высокий / Средний / Низкий):') || 'Средний';
    const deadline = prompt('Срок (например: до 12.11):') || '';

    const level = normalizePriority(priorityInput);

    boardData[status].push({
      title: title.trim(),
      desc: desc.trim(),
      priority: level,      // сохраняем НОРМАЛИЗОВАННОЕ значение
      deadline: deadline.trim()
    });

    renderBoard();
  });
});

// === DRAG & DROP ===
let draggedItem = null;
let sourceStatus = null;

function addDragEvents(el) {
  el.addEventListener('dragstart', e => {
    draggedItem = el;
    sourceStatus = el.closest('.column').dataset.status;
    el.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  el.addEventListener('dragend', () => {
    if (draggedItem) draggedItem.classList.remove('dragging');
    draggedItem = null;
  });
}

columns.forEach(column => {
  const taskList = column.querySelector('.task-list');

  taskList.addEventListener('dragover', e => {
    e.preventDefault();
    column.classList.add('drag-over');
  });

  taskList.addEventListener('dragleave', () => {
    column.classList.remove('drag-over');
  });

  taskList.addEventListener('drop', e => {
    e.preventDefault();
    column.classList.remove('drag-over');
    if (!draggedItem) return;

    const targetStatus = column.dataset.status;
    const index = +draggedItem.dataset.index;
    const movedTask = boardData[sourceStatus][index];

    boardData[sourceStatus].splice(index, 1);
    boardData[targetStatus].push(movedTask);

    renderBoard();
  });
});

// === СЧЁТЧИКИ ===
function updateCount(column) {
  const countEl = column.querySelector('.column__count');
  const status = column.dataset.status;
  countEl.textContent = boardData[status].length;
}

// === СТАРТ ===
renderBoard();
