// TaskFlow Script — Week 4: Drag-and-Drop, Polish & Deploy

const STORAGE_KEY = 'taskflow_tasks_v1';
const STATUS_ORDER = ['todo', 'in-progress', 'done'];

const STATUS_CONFIG = {
    todo: { label: 'To Do', listId: 'todo-list', countId: 'todo-count' },
    'in-progress': { label: 'In Progress', listId: 'in-progress-list', countId: 'in-progress-count' },
    done: { label: 'Done', listId: 'done-list', countId: 'done-count' }
};

const PRIORITY_LABELS = {
    high: 'High',
    medium: 'Medium',
    low: 'Low'
};

const CARD_COLORS = ['card-blue', 'card-green', 'card-yellow', 'card-pink'];

const AVATARS = [
    'images/avatar-female.svg',
    'images/avatar-male-1.svg',
    'images/avatar-male-2.svg'
];

// Fallback starter tasks for file:// usage where fetch('starter-tasks.json') may be blocked
const DEFAULT_STARTER_TASKS = [
    {
        id: 'starter-1',
        title: 'Design new homepage',
        dueDate: 'June 15',
        priority: 'high',
        status: 'todo',
        colorClass: 'card-blue',
        avatar: 'images/avatar-female.svg'
    },
    {
        id: 'starter-2',
        title: 'Prepare presentation',
        dueDate: 'June 18',
        priority: 'medium',
        status: 'todo',
        colorClass: 'card-green',
        avatar: 'images/avatar-male-1.svg'
    },
    {
        id: 'starter-3',
        title: 'Update user onboarding',
        dueDate: 'June 20',
        priority: 'low',
        status: 'todo',
        colorClass: 'card-yellow',
        avatar: 'images/avatar-male-2.svg'
    },
    {
        id: 'starter-4',
        title: 'Develop login feature',
        dueDate: 'June 12',
        priority: 'high',
        status: 'in-progress',
        colorClass: 'card-yellow',
        avatar: 'images/avatar-male-2.svg'
    },
    {
        id: 'starter-5',
        title: 'Fix bug #482',
        dueDate: 'June 14',
        priority: 'high',
        status: 'in-progress',
        colorClass: 'card-pink',
        avatar: 'images/avatar-female.svg'
    },
    {
        id: 'starter-6',
        title: 'Create dashboards',
        dueDate: 'June 10',
        priority: 'medium',
        status: 'done',
        colorClass: 'card-green',
        avatar: 'images/avatar-male-1.svg'
    },
    {
        id: 'starter-7',
        title: 'Update user profile',
        dueDate: 'June 8',
        priority: 'low',
        status: 'done',
        colorClass: 'card-blue',
        avatar: 'images/avatar-male-1.svg'
    },
    {
        id: 'starter-8',
        title: 'Organize files',
        dueDate: 'June 7',
        priority: 'low',
        status: 'done',
        colorClass: 'card-yellow',
        avatar: 'images/avatar-female.svg'
    }
];

const searchInput = document.getElementById('search-input');
const priorityFilter = document.getElementById('priority-filter');
const kanbanBoard = document.getElementById('kanban-board');
const addTaskBtn = document.getElementById('add-task-btn');
const taskModal = document.getElementById('task-modal');
const modalTitleEl = document.getElementById('modal-title');
const taskSubmitBtn = document.getElementById('task-submit-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const taskForm = document.getElementById('task-form');
const taskIdInput = document.getElementById('task-id-input');

const importDataBtn = document.getElementById('import-data-btn');
const importModal = document.getElementById('import-modal');
const closeImportModalBtn = document.getElementById('close-import-modal-btn');
const mergeStarterBtn = document.getElementById('merge-starter-btn');
const resetStarterBtn = document.getElementById('reset-starter-btn');
const importFileInput = document.getElementById('import-file-input');
const exportTasksBtn = document.getElementById('export-tasks-btn');
const clearTasksBtn = document.getElementById('clear-tasks-btn');
const toastEl = document.getElementById('toast');

const dropIndicator = document.createElement('div');
dropIndicator.className = 'drop-indicator';

let tasks = [];
let draggedTaskId = null;
let toastTimer = null;

function generateTaskId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return `task-${crypto.randomUUID()}`;
    }
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeStatus(rawStatus) {
    const value = String(rawStatus || '').trim().toLowerCase();
    if (value === 'in-progress' || value === 'in progress' || value === 'in-progress-list') {
        return 'in-progress';
    }
    if (value === 'done' || value === 'done-list' || value === 'completed') {
        return 'done';
    }
    return 'todo';
}

function normalizePriority(rawPriority) {
    const value = String(rawPriority || '').trim().toLowerCase();
    if (value === 'high' || value === 'medium' || value === 'low') {
        return value;
    }
    return 'medium';
}

function normalizeTask(raw, index = 0) {
    if (!raw || typeof raw !== 'object') return null;

    const title = String(raw.title || '').trim();
    if (!title) return null;

    const dueDate = String(raw.dueDate || raw.date || '').trim() || 'No date';
    const priority = normalizePriority(raw.priority);
    const status = normalizeStatus(raw.status);
    const colorClass = CARD_COLORS.includes(raw.colorClass)
        ? raw.colorClass
        : CARD_COLORS[index % CARD_COLORS.length];
    const avatar = AVATARS.includes(raw.avatar)
        ? raw.avatar
        : AVATARS[index % AVATARS.length];
    const id = typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : generateTaskId();

    return { id, title, dueDate, priority, status, colorClass, avatar };
}

function normalizeTaskList(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList
        .map((item, idx) => normalizeTask(item, idx))
        .filter(Boolean);
}

function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer) {
        clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
        toastEl.hidden = true;
    }, 2400);
}

function loadTasksFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw === null) return null;
        const parsed = JSON.parse(raw);
        return normalizeTaskList(parsed);
    } catch {
        return null;
    }
}

function saveTasksToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
        showToast('Could not save tasks to localStorage');
    }
}

async function fetchStarterTasks() {
    try {
        const response = await fetch('starter-tasks.json');
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        const normalized = normalizeTaskList(data);
        if (normalized.length > 0) return normalized;
    } catch {
        // Fallback for file:// or offline environments
    }
    return DEFAULT_STARTER_TASKS.map((task) => ({ ...task }));
}

function createTaskCardElement(task) {
    const card = document.createElement('article');
    card.className = `task-card ${task.colorClass}`;
    card.draggable = true;
    card.dataset.id = task.id;

    const topRow = document.createElement('div');
    topRow.className = 'task-card-top';

    const titleEl = document.createElement('h3');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    const avatarEl = document.createElement('img');
    avatarEl.className = 'assignee-avatar';
    avatarEl.alt = 'Assignee';
    avatarEl.src = task.avatar;

    topRow.append(titleEl, avatarEl);

    const dateEl = document.createElement('p');
    dateEl.className = 'task-date';
    dateEl.textContent = task.dueDate;

    const footer = document.createElement('div');
    footer.className = 'task-card-footer';

    const badgeEl = document.createElement('span');
    badgeEl.className = `priority-badge priority-${task.priority}`;
    badgeEl.textContent = PRIORITY_LABELS[task.priority] || 'Medium';

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const statusIdx = STATUS_ORDER.indexOf(task.status);

    const moveLeftBtn = document.createElement('button');
    moveLeftBtn.type = 'button';
    moveLeftBtn.className = 'task-action-btn move-left-btn';
    moveLeftBtn.setAttribute('aria-label', 'Move task left');
    moveLeftBtn.innerHTML = '&larr;';
    if (statusIdx > 0) {
        moveLeftBtn.title = `Move to ${STATUS_CONFIG[STATUS_ORDER[statusIdx - 1]].label}`;
    }

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'task-action-btn edit-task-btn';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.innerHTML = '&#9998;';

    const moveRightBtn = document.createElement('button');
    moveRightBtn.type = 'button';
    moveRightBtn.className = 'task-action-btn move-right-btn';
    moveRightBtn.setAttribute('aria-label', 'Move task right');
    moveRightBtn.innerHTML = '&rarr;';
    if (statusIdx >= 0 && statusIdx < STATUS_ORDER.length - 1) {
        moveRightBtn.title = `Move to ${STATUS_CONFIG[STATUS_ORDER[statusIdx + 1]].label}`;
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'task-action-btn delete-task-btn';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.innerHTML = '&times;';

    actions.append(moveLeftBtn, editBtn, moveRightBtn, deleteBtn);
    footer.append(badgeEl, actions);
    card.append(topRow, dateEl, footer);

    return card;
}

function renderBoard() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const activePriority = priorityFilter?.value || 'all';
    const isFiltering = Boolean(query) || activePriority !== 'all';

    STATUS_ORDER.forEach((status) => {
        const config = STATUS_CONFIG[status];
        const listEl = document.getElementById(config.listId);
        const countEl = document.getElementById(config.countId);
        if (!listEl) return;

        listEl.innerHTML = '';

        const columnTasks = tasks.filter((task) => {
            if (task.status !== status) return false;
            if (activePriority !== 'all' && task.priority !== activePriority) return false;
            if (!query) return true;
            const priorityText = PRIORITY_LABELS[task.priority] || '';
            const searchable = `${task.title} ${task.dueDate} ${priorityText}`.toLowerCase();
            return searchable.includes(query);
        });

        if (countEl) {
            countEl.textContent = String(columnTasks.length);
        }

        if (columnTasks.length === 0) {
            const emptyState = document.createElement('p');
            emptyState.className = 'empty-column-state';
            emptyState.textContent = isFiltering ? 'No matching tasks' : 'No tasks yet';
            listEl.appendChild(emptyState);
            return;
        }

        columnTasks.forEach((task) => {
            listEl.appendChild(createTaskCardElement(task));
        });
    });
}

function moveTaskToStatus(taskId, targetStatus, beforeTaskId = null) {
    if (!STATUS_CONFIG[targetStatus]) return;
    const taskIndex = tasks.findIndex((item) => item.id === taskId);
    if (taskIndex === -1) return;

    const [task] = tasks.splice(taskIndex, 1);
    const previousStatus = task.status;
    task.status = targetStatus;

    if (beforeTaskId && beforeTaskId !== taskId) {
        const targetIndex = tasks.findIndex((item) => item.id === beforeTaskId);
        if (targetIndex !== -1) {
            tasks.splice(targetIndex, 0, task);
        } else {
            tasks.push(task);
        }
    } else {
        tasks.push(task);
    }

    saveTasksToStorage();
    renderBoard();

    if (previousStatus !== targetStatus) {
        showToast(`Moved to ${STATUS_CONFIG[targetStatus].label}`);
    } else {
        showToast('Task order updated');
    }
}

function moveTaskByOffset(taskId, offset) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;

    const currentIdx = STATUS_ORDER.indexOf(task.status);
    const nextStatus = STATUS_ORDER[currentIdx + offset];
    if (!nextStatus) return;

    moveTaskToStatus(taskId, nextStatus);
}

function deleteTaskById(taskId) {
    const previousCount = tasks.length;
    tasks = tasks.filter((item) => item.id !== taskId);
    if (tasks.length === previousCount) return;

    saveTasksToStorage();
    renderBoard();
    showToast('Task deleted');
}

function openModal(modal, focusTarget) {
    if (!modal) return;
    modal.hidden = false;
    focusTarget?.focus();
}

function openCreateTaskModal() {
    if (taskIdInput) taskIdInput.value = '';
    if (modalTitleEl) modalTitleEl.textContent = 'Add New Task';
    if (taskSubmitBtn) taskSubmitBtn.textContent = 'Create Task';
    taskForm?.reset();
    openModal(taskModal, document.getElementById('task-title-input'));
}

function openEditTaskModal(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;

    if (taskIdInput) taskIdInput.value = task.id;
    if (modalTitleEl) modalTitleEl.textContent = 'Edit Task';
    if (taskSubmitBtn) taskSubmitBtn.textContent = 'Save Changes';

    document.getElementById('task-title-input').value = task.title;
    document.getElementById('task-date-input').value = task.dueDate;
    document.getElementById('task-priority-input').value = task.priority;
    document.getElementById('task-column-input').value = task.status;
    document.getElementById('task-color-input').value = task.colorClass;

    openModal(taskModal, document.getElementById('task-title-input'));
}

function closeAddTaskModal() {
    if (!taskModal) return;
    taskModal.hidden = true;
    if (taskIdInput) taskIdInput.value = '';
    taskForm?.reset();
}

function closeImportModal() {
    if (!importModal) return;
    importModal.hidden = true;
    if (importFileInput) {
        importFileInput.value = '';
    }
}

function getDragAfterElement(listEl, clientY) {
    const draggableCards = [...listEl.querySelectorAll('.task-card:not(.dragging)')];
    return draggableCards.reduce(
        (closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = clientY - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset, element: child };
            }
            return closest;
        },
        { offset: Number.NEGATIVE_INFINITY, element: null }
    ).element;
}

function clearDragIndicators() {
    dropIndicator.remove();
    document.querySelectorAll('.task-list.drag-over').forEach((list) => {
        list.classList.remove('drag-over');
    });
}

/* Search & Priority Filter */
searchInput?.addEventListener('input', renderBoard);
priorityFilter?.addEventListener('change', renderBoard);

/* Add / Edit Task Modal Events */
addTaskBtn?.addEventListener('click', openCreateTaskModal);
closeModalBtn?.addEventListener('click', closeAddTaskModal);
cancelModalBtn?.addEventListener('click', closeAddTaskModal);

taskModal?.addEventListener('click', (event) => {
    if (event.target === taskModal) closeAddTaskModal();
});

/* Import / Starter Modal Events */
importDataBtn?.addEventListener('click', () => {
    openModal(importModal, mergeStarterBtn);
});
closeImportModalBtn?.addEventListener('click', closeImportModal);

importModal?.addEventListener('click', (event) => {
    if (event.target === importModal) closeImportModal();
});

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (taskModal && !taskModal.hidden) closeAddTaskModal();
    if (importModal && !importModal.hidden) closeImportModal();
});

/* Create or Update Task */
taskForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const editingId = taskIdInput?.value.trim() || '';
    const title = document.getElementById('task-title-input').value.trim();
    const dueDate = document.getElementById('task-date-input').value.trim();
    const priority = normalizePriority(document.getElementById('task-priority-input').value);
    const status = normalizeStatus(document.getElementById('task-column-input').value);
    const colorClass = document.getElementById('task-color-input').value;

    if (!title || !dueDate) return;

    const safeColor = CARD_COLORS.includes(colorClass) ? colorClass : 'card-blue';

    if (editingId) {
        const existingTask = tasks.find((item) => item.id === editingId);
        if (existingTask) {
            existingTask.title = title;
            existingTask.dueDate = dueDate;
            existingTask.priority = priority;
            existingTask.status = status;
            existingTask.colorClass = safeColor;

            saveTasksToStorage();
            renderBoard();
            closeAddTaskModal();
            showToast('Task updated');
            return;
        }
    }

    const newTask = {
        id: generateTaskId(),
        title,
        dueDate,
        priority,
        status,
        colorClass: safeColor,
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)]
    };

    tasks.push(newTask);
    saveTasksToStorage();
    renderBoard();
    closeAddTaskModal();
    showToast('Task added and saved');
});

/* Starter Data: Merge Missing */
mergeStarterBtn?.addEventListener('click', async () => {
    const starterTasks = await fetchStarterTasks();
    const existingKeys = new Set(
        tasks.map((t) => `${t.title.toLowerCase()}::${t.status}`)
    );

    const tasksToAdd = starterTasks.filter(
        (t) => !existingKeys.has(`${t.title.toLowerCase()}::${t.status}`)
    );

    if (tasksToAdd.length === 0) {
        closeImportModal();
        showToast('All starter tasks are already on the board');
        return;
    }

    const withUniqueIds = tasksToAdd.map((t) => ({
        ...t,
        id: tasks.some((existing) => existing.id === t.id) ? generateTaskId() : t.id
    }));

    tasks = [...tasks, ...withUniqueIds];
    saveTasksToStorage();
    renderBoard();
    closeImportModal();
    showToast(`Imported ${withUniqueIds.length} starter task${withUniqueIds.length === 1 ? '' : 's'}`);
});

/* Starter Data: Reset Board */
resetStarterBtn?.addEventListener('click', async () => {
    tasks = await fetchStarterTasks();
    saveTasksToStorage();
    renderBoard();
    closeImportModal();
    showToast(`Starter board loaded (${tasks.length} tasks)`);
});

/* Import Tasks from JSON File */
importFileInput?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const importedRaw = Array.isArray(parsed) ? parsed : parsed?.tasks;
        const normalized = normalizeTaskList(importedRaw);

        if (normalized.length === 0) {
            showToast('No valid tasks found in JSON file');
            importFileInput.value = '';
            return;
        }

        const existingIds = new Set(tasks.map((t) => t.id));
        const safeTasks = normalized.map((task) => {
            const uniqueId = existingIds.has(task.id) ? generateTaskId() : task.id;
            existingIds.add(uniqueId);
            return { ...task, id: uniqueId };
        });

        tasks = [...tasks, ...safeTasks];
        saveTasksToStorage();
        renderBoard();
        closeImportModal();
        showToast(`Imported ${safeTasks.length} task${safeTasks.length === 1 ? '' : 's'} from file`);
    } catch {
        showToast('Invalid JSON file. Please select a valid task list.');
        importFileInput.value = '';
    }
});

/* Export Tasks to JSON File */
exportTasksBtn?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], {
        type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'taskflow-tasks.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Tasks exported as taskflow-tasks.json');
});

/* Clear All Saved Tasks */
clearTasksBtn?.addEventListener('click', () => {
    tasks = [];
    saveTasksToStorage();
    renderBoard();
    closeImportModal();
    showToast('All tasks cleared');
});

/* Move, Edit & Delete via Event Delegation */
kanbanBoard?.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('.task-action-btn');
    if (!actionBtn) return;

    const card = actionBtn.closest('.task-card');
    const taskId = card?.dataset.id;
    if (!taskId) return;

    if (actionBtn.classList.contains('move-left-btn')) {
        moveTaskByOffset(taskId, -1);
    } else if (actionBtn.classList.contains('edit-task-btn')) {
        openEditTaskModal(taskId);
    } else if (actionBtn.classList.contains('move-right-btn')) {
        moveTaskByOffset(taskId, 1);
    } else if (actionBtn.classList.contains('delete-task-btn')) {
        deleteTaskById(taskId);
    }
});

/* Positional Drag & Drop */
kanbanBoard?.addEventListener('dragstart', (event) => {
    const card = event.target.closest('.task-card');
    const taskId = card?.dataset.id;
    if (!card || !taskId) return;

    draggedTaskId = taskId;
    card.classList.add('dragging');
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', taskId);
    }
});

kanbanBoard?.addEventListener('dragend', () => {
    draggedTaskId = null;
    document.querySelectorAll('.task-card.dragging').forEach((card) => {
        card.classList.remove('dragging');
    });
    clearDragIndicators();
});

document.querySelectorAll('.task-list').forEach((list) => {
    list.addEventListener('dragover', (event) => {
        if (!draggedTaskId) return;
        event.preventDefault();
        list.classList.add('drag-over');

        const afterElement = getDragAfterElement(list, event.clientY);
        if (afterElement) {
            list.insertBefore(dropIndicator, afterElement);
        } else {
            list.appendChild(dropIndicator);
        }
    });

    list.addEventListener('dragleave', (event) => {
        if (!list.contains(event.relatedTarget)) {
            list.classList.remove('drag-over');
            if (dropIndicator.parentElement === list) {
                dropIndicator.remove();
            }
        }
    });

    list.addEventListener('drop', (event) => {
        event.preventDefault();
        const targetStatus = list.dataset.column;
        const droppedId = draggedTaskId || event.dataTransfer?.getData('text/plain');
        const afterElement = getDragAfterElement(list, event.clientY);
        const beforeTaskId = afterElement?.dataset.id || null;

        clearDragIndicators();
        draggedTaskId = null;

        if (!droppedId || !targetStatus) return;
        moveTaskToStatus(droppedId, targetStatus, beforeTaskId);
    });
});

/* Sync across browser tabs */
window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    const updated = loadTasksFromStorage();
    if (updated !== null) {
        tasks = updated;
        renderBoard();
    }
});

/* Initialize App */
async function initBoard() {
    const storedTasks = loadTasksFromStorage();
    if (storedTasks !== null) {
        tasks = storedTasks;
    } else {
        tasks = await fetchStarterTasks();
        saveTasksToStorage();
    }
    renderBoard();
}

initBoard();
