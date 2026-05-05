// Local Storage Key
const STORAGE_KEY = 'taskManagerData';

// Initial tasks array
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    { id: 1, title: 'Welcome to your new Task Manager!', completed: false },
    { id: 2, title: 'Double click a task to edit it', completed: false }
];

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');
const taskCount = document.getElementById('taskCount');
const emptyState = document.getElementById('emptyState');
const clearCompletedBtn = document.getElementById('clearCompleted');

// Current filter
let currentFilter = 'all';

// Event Listeners
taskForm.addEventListener('submit', addTask);
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});
clearCompletedBtn.addEventListener('click', clearCompleted);

// Functions
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(e) {
    e.preventDefault();
    
    const title = taskInput.value.trim();
    if (!title) return;

    const newTask = {
        id: Date.now(),
        title,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    taskInput.value = '';
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    // Add removing animation before deleting
    const taskElement = document.getElementById(`task-${id}`);
    if (taskElement) {
        taskElement.classList.add('removing');
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }, 300); // Wait for animation to finish
    } else {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
}

function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
}

function enableEdit(id) {
    const task = tasks.find(t => t.id === id);
    if (!task || task.completed) return; // Don't edit completed tasks

    const titleElement = document.getElementById(`title-${id}`);
    titleElement.contentEditable = true;
    titleElement.classList.add('editing');
    titleElement.focus();

    // Move cursor to end
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(titleElement);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);

    const finishEdit = () => {
        titleElement.contentEditable = false;
        titleElement.classList.remove('editing');
        const newTitle = titleElement.innerText.trim();
        if (newTitle && newTitle !== task.title) {
            tasks = tasks.map(t => t.id === id ? { ...t, title: newTitle } : t);
            saveTasks();
        } else {
            // Revert if empty
            titleElement.innerText = task.title;
        }
    };

    titleElement.addEventListener('blur', finishEdit, { once: true });
    titleElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            titleElement.blur();
        }
        if (e.key === 'Escape') {
            titleElement.innerText = task.title; // Revert
            titleElement.blur();
        }
    });
}

function updateUI() {
    // Update count
    const pendingTasks = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `${pendingTasks} ${pendingTasks === 1 ? 'task' : 'tasks'} pending`;

    // Toggle clear completed button
    const hasCompleted = tasks.some(t => t.completed);
    if (hasCompleted) {
        clearCompletedBtn.classList.remove('hidden');
    } else {
        clearCompletedBtn.classList.add('hidden');
    }
}

function renderTasks() {
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '';
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" id="task-${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="toggleTask(${task.id})"
                >
                <div class="task-content">
                    <span 
                        class="task-title" 
                        id="title-${task.id}"
                        ondblclick="enableEdit(${task.id})"
                    >${task.title}</span>
                </div>
                <div class="task-actions">
                    ${!task.completed ? `<button class="icon-btn edit-btn" onclick="enableEdit(${task.id})" title="Edit"><i class="ph ph-pencil-simple"></i></button>` : ''}
                    <button class="icon-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete"><i class="ph ph-trash"></i></button>
                </div>
            </li>
        `).join('');
    }

    updateUI();
}

// Initial render
renderTasks();