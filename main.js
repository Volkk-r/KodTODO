// Элементы
const input = document.querySelector('.form-add__input');
const addButton = document.querySelector('.form-add__button');
const searchInput = document.querySelector('.toolbar__search');
const footer = document.querySelector('.footer-controls');
const sortSelect = document.querySelector('.toolbar__sort');
const tabButtons = document.querySelectorAll('.tabs__item');
const clearButton = document.querySelector('.footer-controls__clear');
const form = document.querySelector('.form-add');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; // all | active | done
let sortOrder = 'new'; // old | new

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ---------- ОДНА ЗАДАЧА ----------
function renderTask(taskData) {
    // Обёртка
    const task = document.createElement('div');
    task.classList.add('task');
    if (taskData.done) task.classList.add('task--done');

    // Левая часть (контент)
    const content = document.createElement('div');
    content.classList.add('task__content');

    const title = document.createElement('div');
    title.classList.add('task__title');
    title.textContent = taskData.text;

    const meta = document.createElement('div');
    meta.classList.add('task__meta');
    meta.textContent = taskData.date;

    content.append(title, meta);

    // Правая часть (действия)
    const actions = document.createElement('div');
    actions.classList.add('task__actions');

    // Кнопка редактирования
    const editBtn = document.createElement('button');
    editBtn.classList.add('task__action', 'task__action--edit');
    editBtn.title = 'Редактировать';
    editBtn.innerHTML = `
    <svg class="task__icon" viewBox="0 0 24 24" fill="none" stroke="#6f64a3" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  `;

    // Кнопка удаления
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('task__action', 'task__action--delete');
    deleteBtn.title = 'Удалить';
    deleteBtn.innerHTML = `
    <svg class="task__icon" viewBox="0 0 24 24" fill="none" stroke="#cb6e6e" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  `;

    actions.append(editBtn, deleteBtn);
    task.append(content, actions);

    // ----- ЛОГИКА -----

    // Удаление
    deleteBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => t.id !== taskData.id);
        saveTasks();
        renderAll();
    });

    // Редактирование
    editBtn.addEventListener('click', () => {
        const newText = prompt('Измени задачу:', taskData.text);
        if (newText !== null && newText.trim() !== '') {
            taskData.text = newText.trim();
            saveTasks();
            renderAll();
        }
    });

    // Отметка выполнения
    task.addEventListener('click', e => {
        if (e.target.closest('.task__action')) return; // не реагируем на кнопки
        taskData.done = !taskData.done;
        saveTasks();
        renderAll();
    });

    return task;
}

clearButton.addEventListener('click', () => {
    // оставляем только невыполненные
    tasks = tasks.filter(task => !task.done);
    saveTasks();
    renderAll();
});
// ---------- ВСЕ ЗАДАЧИ ----------
function renderAll() {
    document.querySelectorAll('.task').forEach(t => t.remove());

    let filtered = tasks.filter(task => {
        if (currentFilter === 'active') return !task.done;
        if (currentFilter === 'done') return task.done;
        return true;
    });

    const query = searchInput.value.trim().toLowerCase();
    if (query) {
        filtered = filtered.filter(t => t.text.toLowerCase().includes(query));
    }

    filtered.sort((a, b) => {
        if (sortOrder === 'new') return b.id - a.id;
        return a.id - b.id;
    });

    filtered.forEach(task => footer.before(renderTask(task)));

    updateCounters();
}

// ---------- ДОБАВЛЕНИЕ ----------
function addTask() {
    const text = input.value.trim();
    if (text === '' || text.length < 3) {
        input.classList.add('input--error');
        return;
    }
    input.classList.remove('input--error');

    const newTask = {
        id: Date.now(),
        text,
        done: false,
        date: new Date().toLocaleString(),
    };

    tasks.push(newTask);
    saveTasks();
    input.value = '';
    renderAll();
}

// addButton.addEventListener('click', addTask);
form.addEventListener('submit', (event) => {
    event.preventDefault(); // отменяем перезагрузку страницы
    addTask();
});


// ---------- ПОИСК ----------
searchInput.addEventListener('input', renderAll);

// ---------- ФИЛЬТРЫ ----------
tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('tabs__item--active'));
        btn.classList.add('tabs__item--active');

        if (btn.textContent.includes('Активные')) currentFilter = 'active';
        else if (btn.textContent.includes('Заверш')) currentFilter = 'done';
        else currentFilter = 'all';

        renderAll();
    });
});

// ---------- СОРТИРОВКА ----------
sortSelect.addEventListener('change', () => {
    sortOrder = sortSelect.value.includes('новые') ? 'new' : 'old';
    renderAll();
});

// ---------- СЧЁТЧИКИ ----------
function updateCounters() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.done).length;
    const done = tasks.filter(t => t.done).length;
    clearButton.disabled = tasks.every(task => !task.done);

    const counters = document.querySelector('.footer-controls__counters');
    if (counters) {
        counters.innerHTML = `
      <span>Всего: ${total}</span>
      <span>Активных: ${active}</span>
      <span>Выполненных: ${done}</span>
    `;
    }
}

// ---------- ПЕРВОЕ ОТОБРАЖЕНИЕ ----------
renderAll();
