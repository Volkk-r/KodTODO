// ====== HABITS TRACKER ======

const habitsBoard = document.querySelector('.habits-board');
const habitForm = document.querySelector('.habit-form');
const addHabitButton = document.querySelector('.add-habit');

if (!habitsBoard || !habitForm || !addHabitButton) {
    console.warn("Habit tracker: elements missing");
} else {

    // Элементы формы
    const nameInput = habitForm.querySelector('.habit-input:not(.habit-goal)');
    const scheduleSelect = habitForm.querySelector('.habit-select');
    const customDaysBlock = habitForm.querySelector('.habit-custom-days');
    const customDayButtons = customDaysBlock.querySelectorAll('.weekday-btn');
    const goalInput = habitForm.querySelector('.habit-goal');
    const colorButtons = habitForm.querySelectorAll('.color-tag');
    const submitButton = habitForm.querySelector('.habit-add-btn');
    const cancelButton = habitForm.querySelector('.habit-cancel-btn');

    const STORAGE_KEY = 'tasklite_habits';

    // Хранилище
    function loadHabits() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveHabits() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    }

    let habits = loadHabits();

    // Метки категорий
    const CATEGORY_LABELS = {
        'color-health': 'Здоровье и тело',
        'color-study': 'Учёба и развитие',
        'color-emotion': 'Эмоциональное состояние',
        'color-home': 'Дом и быт',
        'color-work': 'Работа и финансы',
        'color-social': 'Социальные привычки',
    };

    function getCategoryLabel(colorClass) {
        return CATEGORY_LABELS[colorClass] || 'Привычки';
    }

    // Экранируем имя
    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Активность дня
    function isActiveDay(habit, uiIndex) {
        if (habit.schedule === 'daily') return true;
        if (habit.schedule === 'weekdays') return uiIndex >= 0 && uiIndex <= 4;
        if (habit.schedule === 'custom') return habit.activeDays.includes(uiIndex);
        return true;
    }

    // Подсчёт серии (полностью недельно)
    function calculateStreak(habit) {
        const comps = habit.completions || {};
        const act = habit.activeDays;
        if (!act || act.length === 0) return 0;

        // today index
        const jsDay = new Date().getDay(); // 0=Вс..6=Сб
        const todayUi = (jsDay === 0 ? 6 : jsDay - 1); // 0=Пн..6=Вс

        // Найти последний выполненный активный день
        let lastDone = -1;
        for (let i = todayUi; i >= 0; i--) {
            if (isActiveDay(habit, i) && comps[i]) {
                lastDone = i;
                break;
            }
        }
        if (lastDone === -1) return 0;

        // Идти назад и считать подряд
        let streak = 0;
        for (let i = lastDone; i >= 0; i--) {
            if (!isActiveDay(habit, i)) continue;

            if (comps[i]) streak++;
            else break;
        }

        return streak;
    }

    // Рендер привычек
    function renderHabits() {
        habitsBoard.innerHTML = '';

        if (!habits.length) {
            habitsBoard.innerHTML = `
                <p class="habits-empty">
                    Пока нет привычек. Нажми «Добавить привычку», чтобы начать.
                </p>`;
            return;
        }

        const weekLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        const jsDay = new Date().getDay();
        const todayUi = (jsDay === 0 ? 6 : jsDay - 1);

        habits.forEach(habit => {
            const streak = calculateStreak(habit);
            const goal = habit.goal;
            const streakText = goal > 0 ? `Серия: ${streak} / ${goal}` : `Серия: ${streak}`;

            const card = document.createElement('article');
            card.className = 'habit';
            card.dataset.id = habit.id;

            const categoryLabel = getCategoryLabel(habit.colorClass);

            card.innerHTML = `
                <header class="habit__header">
                    <div class="habit__color-tag ${habit.colorClass}"></div>

                    <div class="habit__info">
                        <div class="habit__name">${escapeHtml(habit.name)}</div>
                        <div class="habit__meta">
                            <span class="habit__category">${categoryLabel}</span>
                            <span class="habit__streak">${streakText}</span>
                        </div>
                    </div>

                    <button class="habit__delete" title="Удалить привычку">×</button>
                </header>

                <div class="habit__tracker"></div>
            `;

            const tracker = card.querySelector('.habit__tracker');

            for (let i = 0; i < 7; i++) {
                const btn = document.createElement('button');
                btn.className = 'day';
                btn.textContent = weekLabels[i];
                btn.dataset.index = i;

                const active = isActiveDay(habit, i);
                const isDone = habit.completions?.[i];
                const isFuture = i > todayUi;

                if (isDone) btn.classList.add('done');

                // disabled логика
                if (!active || isFuture) {
                    btn.disabled = true;
                }

                tracker.appendChild(btn);
            }

            habitsBoard.appendChild(card);
        });
    }

    // ====== ФОРМА ======

    function resetCustomDays() {
        customDayButtons.forEach(btn => btn.classList.remove('active'));
    }

    function openForm() {
        habitForm.classList.remove('hidden');
        addHabitButton.classList.add('hidden');
    }

    function closeForm() {
        habitForm.classList.add('hidden');
        addHabitButton.classList.remove('hidden');

        nameInput.value = '';
        goalInput.value = '';
        scheduleSelect.value = 'daily';
        customDaysBlock.classList.add('hidden');
        resetCustomDays();

        colorButtons.forEach((btn, index) => {
            btn.classList.toggle('active', index === 0);
        });
    }

    // Select расписаний
    scheduleSelect.addEventListener('change', () => {
        if (scheduleSelect.value === 'custom') {
            customDaysBlock.classList.remove('hidden');
        } else {
            customDaysBlock.classList.add('hidden');
            resetCustomDays();
        }
    });

    // Кастом дни
    customDayButtons.forEach(btn => {
        btn.addEventListener('click', () => btn.classList.toggle('active'));
    });

    // Выбор цвета
    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            colorButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    function getSelectedColorClass() {
        return habitForm.querySelector('.color-tag.active')?.dataset.color || 'color-health';
    }

    // Открыть форму
    addHabitButton.addEventListener('click', openForm);
    cancelButton.addEventListener('click', closeForm);

    // Создание привычки
    function getActiveDaysForNewHabit(schedule) {
        if (schedule === 'daily') return [0, 1, 2, 3, 4, 5, 6];
        if (schedule === 'weekdays') return [0, 1, 2, 3, 4];
        if (schedule === 'custom') {
            return [...customDayButtons]
                .filter(b => b.classList.contains('active'))
                .map(b => Number(b.dataset.day));
        }
        return [0, 1, 2, 3, 4, 5, 6];
    }

    submitButton.addEventListener('click', () => {
        const name = nameInput.value.trim();
        const schedule = scheduleSelect.value;
        const goal = Number(goalInput.value);
        const colorClass = getSelectedColorClass();

        if (!name) {
            alert('Введите название привычки');
            return;
        }

        const activeDays = getActiveDaysForNewHabit(schedule);
        if (schedule === 'custom' && activeDays.length === 0) {
            alert('Выберите хотя бы один день недели');
            return;
        }

        habits.push({
            id: String(Date.now()),
            name,
            schedule,
            activeDays,
            goal: goal > 0 ? goal : 0,
            colorClass,
            completions: {}
        });

        saveHabits();
        renderHabits();
        closeForm();
    });

    // Клик по дням
    habitsBoard.addEventListener('click', (event) => {
        const deleteBtn = event.target.closest('.habit__delete');

        // === УДАЛЕНИЕ ПРИВЫЧКИ ===
        if (deleteBtn) {
            const card = deleteBtn.closest('.habit');
            if (!card) return;

            const id = card.dataset.id;
            habits = habits.filter(h => h.id !== id);

            saveHabits();
            renderHabits();
            return;
        }

        const dayBtn = event.target.closest('.day');
        if (!dayBtn || dayBtn.disabled) return;

        const card = dayBtn.closest('.habit');
        const habit = habits.find(h => h.id === card.dataset.id);
        if (!habit) return;

        const index = Number(dayBtn.dataset.index);
        if (index > (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1)) return;

        habit.completions[index] = !habit.completions[index];
        // Проверка достижения цели
        if (habit.goal > 0) {
            const streak = calculateStreak(habit);

            if (streak >= habit.goal) {
                const wantDelete = confirm(
                    `🎉 Цель выполнена!\n"${habit.name}" достигла цели ${habit.goal} дней.\nУдалить привычку?`
                );

                if (wantDelete) {
                    habits = habits.filter(h => h.id !== habit.id);
                    saveHabits();
                    renderHabits();
                    return; // выходим из обработчика
                }
            }
        }

        saveHabits();
        renderHabits();
    });

    renderHabits();
}
