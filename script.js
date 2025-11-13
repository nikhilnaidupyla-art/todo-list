// === Element Selectors ===
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");
const emptyState = document.getElementById("emptyState");
const clearAllBtn = document.getElementById("clearAll");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// === Event Listeners ===
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});
clearAllBtn.addEventListener("click", clearAll);

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// === Add Task ===
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return;

  const newTask = { text, completed: false };
  tasks.push(newTask);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  taskInput.value = "";
  renderTasks();
}

// === Toggle Complete ===
function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

// === Delete Task ===
function deleteTask(index) {
  tasks.splice(index, 1);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

// === Clear All ===
function clearAll() {
  tasks = [];
  localStorage.removeItem("tasks");
  renderTasks();
}
/*========= Render Task========== */
function renderTasks() {
  taskList.innerHTML = "";

  let filteredTasks = tasks;
  if (currentFilter === "active") filteredTasks = tasks.filter(t => !t.completed);
  if (currentFilter === "completed") filteredTasks = tasks.filter(t => t.completed);

  filteredTasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.classList.toggle("completed", task.completed);

    if (task.editing) {
      li.innerHTML = `
        <div class="edit-mode">
          <input type="text" id="editInput${index}" value="${task.text}" class="edit-input" />
          <button onclick="saveEdit(${index})" class="save-btn">💾</button>
          <button onclick="cancelEdit(${index})" class="cancel-btn">✖</button>
        </div>
      `;
    } else {
      li.innerHTML = `
        <label class="task-item">
            <input type="checkbox" ${task.completed ? "checked" : ""} onchange="toggleTask(${index})">
            <span>${task.text}</span>
        </label>

        <div class="task-actions">
          <button 
            onclick="editTask(${index})" 
            title="${task.completed ? 'Cannot edit completed tasks' : 'Edit'}"
            class="edit-btn" 
            ${task.completed ? "disabled" : ""}>
            ✏️
          </button>
          <button onclick="deleteTask(${index})" title="Delete">🗑</button>
        </div>
      `;
    }

    taskList.appendChild(li);
  });

  // Update counters
  totalCount.textContent = tasks.length;
  activeCount.textContent = tasks.filter(t => !t.completed).length;
  completedCount.textContent = tasks.filter(t => t.completed).length;

  // Empty state
  emptyState.style.display = tasks.length === 0 ? "block" : "none";
}

// === Edit Task ===
function editTask(index) {
  tasks[index].editing = true;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();

  // Auto-focus the input after rendering
  setTimeout(() => {
    const input = document.getElementById(`editInput${index}`);
    if (input) {
      input.focus();

      // Allow pressing Enter to save
      input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          saveEdit(index);
        }
      });
    }
  }, 0);
}

// === Save Edit ===
function saveEdit(index) {
  const input = document.getElementById(`editInput${index}`);
  const newText = input.value.trim();

  if (newText === "") {
    alert("Task cannot be empty!");
    return;
  }

  tasks[index].text = newText;
  tasks[index].editing = false;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

// === Cancel Edit ===
function cancelEdit(index) {
  tasks[index].editing = false;
  renderTasks();
}

renderTasks();
