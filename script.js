// Task Manager JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task');
    const tasksList = document.getElementById('tasks');
    const filterAllBtn = document.getElementById('filter-all');
    const filterPendingBtn = document.getElementById('filter-pending');
    const filterCompletedBtn = document.getElementById('filter-completed');
    const darkToggleBtn = document.getElementById('dark-toggle');

    let currentFilter = 'all';
    let currentTheme = 'light';

    // Theme init
    initTheme();

    // Load tasks from localStorage
    loadTasks();

    // Add task event listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    taskInput.addEventListener('input', validateInput);

    // Initial validation
    validateInput();

    // Filter event listeners
    filterAllBtn.addEventListener('click', () => setFilter('all'));
    filterPendingBtn.addEventListener('click', () => setFilter('pending'));
    filterCompletedBtn.addEventListener('click', () => setFilter('completed'));

    function setFilter(filter) {
        currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`filter-${filter}`).classList.add('active');
        filterTasks();
    }

    function setTheme(theme) {
        currentTheme = theme;
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            darkToggleBtn.textContent = 'Light Mode';
        } else {
            document.body.classList.remove('dark-mode');
            darkToggleBtn.textContent = 'Dark Mode';
        }
        localStorage.setItem('theme', theme);
    }

    function toggleTheme() {
        setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    }

    function initTheme() {
        const storedTheme = localStorage.getItem('theme');
        currentTheme = storedTheme === 'dark' ? 'dark' : 'light';
        setTheme(currentTheme);
        darkToggleBtn.addEventListener('click', toggleTheme);
    }

    function validateInput() {
        const taskText = taskInput.value.trim();
        addTaskBtn.disabled = taskText === '';
    }

    function filterTasks() {
        const tasks = document.querySelectorAll('.task-item');
        tasks.forEach(task => {
            const isCompleted = task.classList.contains('completed');
            if (currentFilter === 'all') {
                task.style.display = 'flex';
            } else if (currentFilter === 'pending' && !isCompleted) {
                task.style.display = 'flex';
            } else if (currentFilter === 'completed' && isCompleted) {
                task.style.display = 'flex';
            } else {
                task.style.display = 'none';
            }
        });
    }

    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') {
            alert('Please enter a task description.');
            return;
        }

        const taskId = Date.now().toString();
        const task = {
            id: taskId,
            text: taskText,
            completed: false
        };

        createTaskElement(task);
        saveTask(task);
        taskInput.value = '';
        taskInput.focus();
        filterTasks();
    }

    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.setAttribute('data-id', task.id);

        if (task.completed) {
            li.classList.add('completed');
        }

        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task as completed">
            <span class="task-text">${task.text}</span>
            <button class="delete-btn" aria-label="Delete task">Delete</button>
        `;

        const checkbox = li.querySelector('.task-checkbox');
        const deleteBtn = li.querySelector('.delete-btn');

        checkbox.addEventListener('change', function() {
            toggleTaskCompletion(task.id);
        });

        deleteBtn.addEventListener('click', function() {
            deleteTask(task.id);
        });

        tasksList.appendChild(li);
    }

    function toggleTaskCompletion(taskId) {
        const taskItem = document.querySelector(`[data-id="${taskId}"]`);
        taskItem.classList.toggle('completed');
        const checkbox = taskItem.querySelector('.task-checkbox');
        updateTaskInStorage(taskId, checkbox.checked);
        filterTasks();
    }

    function deleteTask(taskId) {
        const taskItem = document.querySelector(`[data-id="${taskId}"]`);
        taskItem.remove();
        removeTaskFromStorage(taskId);
    }

    function saveTask(task) {
        const tasks = getTasksFromStorage();
        tasks.push(task);
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function updateTaskInStorage(taskId, completed) {
        const tasks = getTasksFromStorage();
        const taskIndex = tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = completed;
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }
    }

    function removeTaskFromStorage(taskId) {
        const tasks = getTasksFromStorage();
        const updatedTasks = tasks.filter(task => task.id !== taskId);
        localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    }

    function getTasksFromStorage() {
        const tasks = localStorage.getItem('tasks');
        return tasks ? JSON.parse(tasks) : [];
    }

    function loadTasks() {
        const tasks = getTasksFromStorage();
        tasks.forEach(task => createTaskElement(task));
        filterTasks();
    }
});