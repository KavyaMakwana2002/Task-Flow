// TaskFlow Script

const searchInput = document.getElementById('search-input');
const kanbanBoard = document.getElementById('kanban-board');
const addTaskBtn = document.getElementById('add-task-btn');
const taskModal = document.getElementById('task-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const taskForm = document.getElementById('task-form');

const COLUMN_ORDER = ['todo-list', 'in-progress-list', 'done-list'];

const COLUMN_LABELS = {
    'todo-list': 'To Do',
    'in-progress-list': 'In Progress',
    'done-list': 'Done'
};

const PRIORITY_LABELS = {
    high: 'High',
    medium: 'Medium',
    low: 'Low'
};

const AVATARS = [
    'images/avatar-female.svg',
    'images/avatar-male-1.svg',
    'images/avatar-male-2.svg'
];

let draggedCard = null;

/**
 * Filter visible task cards based on the current search query.
 */
function filterTasks() {
    if (!searchInput) return;
    const query = searchInput.value.trim().toLowerCase();
    const cards = document.querySelectorAll('.task-card');

    cards.forEach((card) => {
        const title = card.querySelector('.task-title')?.textContent || '';
        const date = card.querySelector('.task-date')?.textContent || '';
        const priority = card.querySelector('.priority-badge')?.textContent || '';
        const searchableText = `${title} ${date} ${priority}`.toLowerCase();

        card.style.display = searchableText.includes(query) ? '' : 'none';
    });
}

/**
 * Update move button tooltips to match the card's current column.
 */
function syncCardMoveTitles(card) {
    const list = card.closest('.task-list');
    if (!list) return;

    const index = COLUMN_ORDER.indexOf(list.id);
    const leftBtn = card.querySelector('.move-left-btn');
    const rightBtn = card.querySelector('.move-right-btn');

    if (leftBtn && index > 0) {
        leftBtn.title = `Move to ${COLUMN_LABELS[COLUMN_ORDER[index - 1]]}`;
    }
    if (rightBtn && index >= 0 && index < COLUMN_ORDER.length - 1) {
        rightBtn.title = `Move to ${COLUMN_LABELS[COLUMN_ORDER[index + 1]]}`;
    }
}

/**
 * Build a new task card element matching the board markup.
 */
function createTaskCardElement({ title, dueDate, priority, colorClass }) {
    const card = document.createElement('article');
    card.className = `task-card ${colorClass}`;
    card.draggable = true;

    const topRow = document.createElement('div');
    topRow.className = 'task-card-top';

    const titleEl = document.createElement('h3');
    titleEl.className = 'task-title';
    titleEl.textContent = title;

    const avatarEl = document.createElement('img');
    avatarEl.className = 'assignee-avatar';
    avatarEl.alt = 'Assignee';
    avatarEl.src = AVATARS[Math.floor(Math.random() * AVATARS.length)];

    topRow.append(titleEl, avatarEl);

    const dateEl = document.createElement('p');
    dateEl.className = 'task-date';
    dateEl.textContent = dueDate;

    const footer = document.createElement('div');
    footer.className = 'task-card-footer';

    const badgeEl = document.createElement('span');
    badgeEl.className = `priority-badge priority-${priority}`;
    badgeEl.textContent = PRIORITY_LABELS[priority] || 'Medium';

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const moveLeftBtn = document.createElement('button');
    moveLeftBtn.type = 'button';
    moveLeftBtn.className = 'task-action-btn move-left-btn';
    moveLeftBtn.setAttribute('aria-label', 'Move task left');
    moveLeftBtn.innerHTML = '&larr;';

    const moveRightBtn = document.createElement('button');
    moveRightBtn.type = 'button';
    moveRightBtn.className = 'task-action-btn move-right-btn';
    moveRightBtn.setAttribute('aria-label', 'Move task right');
    moveRightBtn.innerHTML = '&rarr;';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'task-action-btn delete-task-btn';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.innerHTML = '&times;';

    actions.append(moveLeftBtn, moveRightBtn, deleteBtn);
    footer.append(badgeEl, actions);
    card.append(topRow, dateEl, footer);

    return card;
}

/**
 * Move a task card horizontally to an adjacent column (-1 left, +1 right).
 */
function moveCardByOffset(card, offset) {
    const currentList = card.closest('.task-list');
    if (!currentList) return;

    const currentIndex = COLUMN_ORDER.indexOf(currentList.id);
    const targetListId = COLUMN_ORDER[currentIndex + offset];
    if (!targetListId) return;

    const targetList = document.getElementById(targetListId);
    if (!targetList) return;

    targetList.appendChild(card);
    syncCardMoveTitles(card);
}

function openModal() {
    if (!taskModal) return;
    taskModal.hidden = false;
    document.getElementById('task-title-input')?.focus();
}

function closeModal() {
    if (!taskModal) return;
    taskModal.hidden = true;
    taskForm?.reset();
}

/* Search */
searchInput?.addEventListener('input', filterTasks);

/* Modal Events */
addTaskBtn?.addEventListener('click', openModal);
closeModalBtn?.addEventListener('click', closeModal);
cancelModalBtn?.addEventListener('click', closeModal);

taskModal?.addEventListener('click', (event) => {
    if (event.target === taskModal) {
        closeModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && taskModal && !taskModal.hidden) {
        closeModal();
    }
});

/* Add Task */
taskForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const title = document.getElementById('task-title-input').value.trim();
    const dueDate = document.getElementById('task-date-input').value.trim();
    const priority = document.getElementById('task-priority-input').value;
    const columnId = document.getElementById('task-column-input').value;
    const colorClass = document.getElementById('task-color-input').value;

    if (!title || !dueDate) return;

    const targetList = document.getElementById(columnId);
    if (!targetList) return;

    const card = createTaskCardElement({ title, dueDate, priority, colorClass });
    targetList.appendChild(card);
    syncCardMoveTitles(card);
    filterTasks();

    closeModal();
});

/* Move & Delete via Event Delegation */
kanbanBoard?.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('.task-action-btn');
    if (!actionBtn) return;

    const card = actionBtn.closest('.task-card');
    if (!card) return;

    if (actionBtn.classList.contains('move-left-btn')) {
        moveCardByOffset(card, -1);
    } else if (actionBtn.classList.contains('move-right-btn')) {
        moveCardByOffset(card, 1);
    } else if (actionBtn.classList.contains('delete-task-btn')) {
        card.remove();
    }
});

/* Drag & Drop */
kanbanBoard?.addEventListener('dragstart', (event) => {
    const card = event.target.closest('.task-card');
    if (!card) return;

    draggedCard = card;
    card.classList.add('dragging');
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', card.querySelector('.task-title')?.textContent || 'task');
    }
});

kanbanBoard?.addEventListener('dragend', () => {
    if (draggedCard) {
        draggedCard.classList.remove('dragging');
        draggedCard = null;
    }
    document.querySelectorAll('.task-list.drag-over').forEach((list) => {
        list.classList.remove('drag-over');
    });
});

document.querySelectorAll('.task-list').forEach((list) => {
    list.addEventListener('dragover', (event) => {
        if (!draggedCard) return;
        event.preventDefault();
        list.classList.add('drag-over');
    });

    list.addEventListener('dragleave', (event) => {
        if (!list.contains(event.relatedTarget)) {
            list.classList.remove('drag-over');
        }
    });

    list.addEventListener('drop', (event) => {
        event.preventDefault();
        list.classList.remove('drag-over');
        if (!draggedCard) return;

        list.appendChild(draggedCard);
        syncCardMoveTitles(draggedCard);
    });
});
