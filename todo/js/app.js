// =========================================
// Infinity Tasks - Dashboard script (app.js)
// =========================================
// Sections in this file:
//   1. Setup and state
//   2. Find the page elements
//   3. Saving and loading (LocalStorage)
//   4. Task actions (add, complete, delete, filter)
//   5. Drawing the screen (render functions)
//   6. Event listeners
//   7. Start the app
// =========================================

(function () {
  'use strict';

  // ---------- 1. Setup and state ----------

  // The name of the LocalStorage key where tasks are saved
  var STORAGE_KEY = 'infinityTasks';

  // All tasks. Each task looks like: { id: 'task-...', text: 'Buy milk', completed: false }
  var tasks = [];

  // Which filter is active: 'all', 'active' or 'completed'
  var currentFilter = 'all';

  // ---------- 2. Find the page elements ----------

  var taskForm = document.getElementById('add-task-form');
  var taskInput = document.getElementById('task-input');
  var formError = document.getElementById('form-error');
  var createTaskBtn = document.getElementById('create-task-btn');

  var filterButtons = document.querySelectorAll('.filter-btn');
  var taskList = document.getElementById('task-list');
  var listEmpty = document.getElementById('list-empty');
  var visibleCount = document.getElementById('visible-count');

  var totalCount = document.getElementById('total-count');
  var completedCount = document.getElementById('completed-count');
  var pendingCount = document.getElementById('pending-count');

  var progressText = document.getElementById('progress-text');
  var progressPercent = document.getElementById('progress-percent');
  var progressFill = document.getElementById('progress-fill');
  var progressTrack = document.getElementById('progress-track');

  var upNextLabel = document.getElementById('up-next-label');
  var upNextTask = document.getElementById('up-next-task');
  var upNextEmpty = document.getElementById('up-next-empty');

  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = document.getElementById('site-nav');

  // ---------- 3. Saving and loading (LocalStorage) ----------

  // Read the saved tasks from the browser.
  // Returns an empty list if nothing is saved or the saved data is broken.
  function loadTasks() {
    try {
      var savedText = localStorage.getItem(STORAGE_KEY); // read the saved text
      if (savedText === null) {
        return [];
      }

      var parsed = JSON.parse(savedText); // turn the text back into a list
      if (!Array.isArray(parsed)) {
        return [];
      }

      // Keep only items that have the right shape
      return parsed.filter(function (task) {
        return task &&
          typeof task.id === 'string' &&
          typeof task.text === 'string' &&
          typeof task.completed === 'boolean';
      });
    } catch (error) {
      console.warn('Could not load saved tasks:', error);
      return [];
    }
  }

  // Save the current tasks to the browser
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); // turn the list into text and save it
    } catch (error) {
      console.warn('Could not save tasks:', error);
    }
  }

  // Create a unique ID for a new task
  function createTaskId() {
    var timePart = Date.now().toString(36);
    var randomPart = Math.random().toString(36).slice(2, 8);
    return 'task-' + timePart + '-' + randomPart;
  }

  // ---------- 4. Task actions ----------

  // Add a new task to the list
  function addTask(text) {
    tasks.push({
      id: createTaskId(),
      text: text,
      completed: false
    });
    saveTasks();
    renderAll();
  }

  // Switch a task between completed and not completed
  function toggleTask(taskId) {
    var task = findTask(taskId);
    if (!task) {
      return;
    }
    task.completed = !task.completed;
    saveTasks();
    renderAll();
    focusTaskCheckbox(taskId); // the list was redrawn, so put focus back
  }

  // Put keyboard focus back on a task's checkbox after the list is redrawn
  function focusTaskCheckbox(taskId) {
    var checkbox = taskList.querySelector('.task-checkbox[data-id="' + taskId + '"]');
    if (checkbox) {
      checkbox.focus();
    }
  }

  // Remove a task from the list
  function deleteTask(taskId) {
    tasks = tasks.filter(function (task) {
      return task.id !== taskId;
    });
    saveTasks();
    renderAll();
  }

  // Change the filter ('all', 'active' or 'completed')
  function setFilter(filterName) {
    currentFilter = filterName;

    filterButtons.forEach(function (button) {
      var isActive = button.dataset.filter === filterName;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    renderTaskList();
  }

  // Find a task by its ID
  function findTask(taskId) {
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === taskId) {
        return tasks[i];
      }
    }
    return null;
  }

  // Count how many tasks are completed
  function countCompleted() {
    return tasks.filter(function (task) {
      return task.completed;
    }).length;
  }

  // Return only the tasks that match the active filter
  function getVisibleTasks() {
    return tasks.filter(function (task) {
      if (currentFilter === 'active') {
        return !task.completed;
      }
      if (currentFilter === 'completed') {
        return task.completed;
      }
      return true; // 'all'
    });
  }

  // ---------- 5. Drawing the screen ----------

  // Redraw every part of the dashboard
  function renderAll() {
    renderStats();
    renderProgress();
    renderUpNext();
    renderTaskList();
  }

  // Update the three numbers at the top
  function renderStats() {
    var total = tasks.length;
    var completed = countCompleted();
    var pending = total - completed;

    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
  }

  // Update the progress text, percentage and bar
  function renderProgress() {
    var total = tasks.length;
    var completed = countCompleted();
    var percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    progressText.textContent = completed + ' of ' + total + ' tasks completed';
    progressPercent.textContent = percent + '%';
    progressFill.style.width = percent + '%';
    progressTrack.setAttribute('aria-valuenow', String(percent));
  }

  // Show the next pending task, or the empty message if there is none
  function renderUpNext() {
    var nextTask = null;
    for (var i = 0; i < tasks.length; i++) {
      if (!tasks[i].completed) {
        nextTask = tasks[i];
        break;
      }
    }

    if (nextTask) {
      var pending = tasks.length - countCompleted();
      upNextLabel.textContent = pending === 1 ? '1 pending task' : pending + ' pending tasks';
      upNextTask.textContent = nextTask.text;
      upNextTask.hidden = false;
      upNextEmpty.hidden = true;
    } else {
      upNextLabel.textContent = 'Empty Queue';
      upNextTask.textContent = '';
      upNextTask.hidden = true;
      upNextEmpty.hidden = false;
    }
  }

  // Build the task list shown on the screen
  function renderTaskList() {
    var visible = getVisibleTasks();

    // Remove the old list items before adding the new ones
    taskList.innerHTML = '';

    visible.forEach(function (task) {
      taskList.appendChild(createTaskItem(task));
    });

    visibleCount.textContent = 'Showing ' + visible.length + (visible.length === 1 ? ' task' : ' tasks');

    // Show a message when there is nothing to display
    if (tasks.length === 0) {
      listEmpty.textContent = 'No tasks yet. Add your first task!';
      listEmpty.hidden = false;
    } else if (visible.length === 0) {
      listEmpty.textContent = 'No tasks match this filter.';
      listEmpty.hidden = false;
    } else {
      listEmpty.hidden = true;
    }
  }

  // Create one list item (checkbox, text and delete button) for a task
  function createTaskItem(task) {
    var item = document.createElement('li');
    item.className = 'task-item' + (task.completed ? ' is-completed' : '');

    // Label wraps the checkbox and text so clicking the text also toggles the task
    var label = document.createElement('label');
    label.className = 'task-label';

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.dataset.id = task.id;

    var visual = document.createElement('span');
    visual.className = 'checkbox-visual';
    visual.setAttribute('aria-hidden', 'true');

    var text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text; // textContent keeps typed text safe

    label.appendChild(checkbox);
    label.appendChild(visual);
    label.appendChild(text);

    var deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.dataset.id = task.id;
    deleteBtn.setAttribute('aria-label', 'Delete task: ' + task.text);
    deleteBtn.title = 'Delete task';
    deleteBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>' +
      '</svg>';

    item.appendChild(label);
    item.appendChild(deleteBtn);
    return item;
  }

  // ---------- 6. Event listeners ----------

  // Add a task when the form is submitted.
  // The form submits when the button is clicked OR when Enter is pressed in the input.
  taskForm.addEventListener('submit', function (event) {
    event.preventDefault(); // stop the page from reloading

    var text = taskInput.value.trim();

    if (text === '') {
      formError.textContent = 'Type a task before adding it.';
      formError.hidden = false;
      taskInput.focus();
      return;
    }

    formError.textContent = '';
    formError.hidden = true;

    addTask(text);

    taskInput.value = '';
    taskInput.focus();
  });

  // Clear the error message as soon as the user starts typing again
  taskInput.addEventListener('input', function () {
    if (!formError.hidden) {
      formError.hidden = true;
      formError.textContent = '';
    }
  });

  // Handle checkbox changes and delete button clicks.
  // One listener on the list handles every task (event delegation).
  taskList.addEventListener('change', function (event) {
    if (event.target.classList.contains('task-checkbox')) {
      toggleTask(event.target.dataset.id);
    }
  });

  taskList.addEventListener('click', function (event) {
    var deleteBtn = event.target.closest('.delete-btn');
    if (deleteBtn) {
      deleteTask(deleteBtn.dataset.id);
    }
  });

  // Filter buttons: All, Active, Completed
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setFilter(button.dataset.filter);
    });
  });

  // "Create Task" button focuses the input field
  createTaskBtn.addEventListener('click', function () {
    taskInput.focus();
  });

  // Mobile menu (open and close)
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    // Close the menu after a link is tapped
    siteNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
      }
    });

    // Close the menu with the Escape key
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
        navToggle.focus();
      }
    });
  }

  // ---------- 7. Start the app ----------

  // Load saved tasks, then draw the screen
  tasks = loadTasks();
  renderAll();
})();