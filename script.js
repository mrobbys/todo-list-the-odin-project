// classes
class Project {
  constructor(name) {
    this.id = Date.now().toString() + Math.random().toString(36).slice(2, 11);
    this.name = name;
    this.tasks = [];
  }
}

class Todo {
  constructor(title, description, date, priority) {
    this.id = Date.now().toString() + Math.random().toString(36).slice(2, 11);
    this.title = title;
    this.description = description;
    this.date = date;
    this.priority = priority;
    this.completed = false;
  }
}

// const
const LOCAL_STORAGE_KEY = "todo_list_app_data";
const SELECTED_PROJECT_KEY = "top_todo_selected_project_id";
const ACTIONS = {
  CHECK: "check",
  DELETE: "delete",
};

const elements = {
  // Header & Controls
  projectSelect: document.getElementById("project-select"),
  newProjectBtn: document.getElementById("new-project-btn"),

  // Todo List Area
  todoList: document.getElementById("todo-list"),

  // Buttons
  addTaskBtn: document.getElementById("add-task-btn"),

  // Modal
  modalWrapper: document.getElementById("modal-wrapper"),
  todoForm: document.getElementById("todo-form"),
  cancelBtn: document.getElementById("cancel-btn"),

  // Form Inputs
  inputTitle: document.getElementById("input-title"),
  inputDesc: document.getElementById("input-desc"),
  inputDate: document.getElementById("input-date"),
  inputPriority: document.getElementById("input-priority"),
};

// state
let projects = [];
let activeProjectId = null;

// app
const app = {
  init: () => {
    const storedProjects = localStorage.getItem(LOCAL_STORAGE_KEY);
    const storedSelectedId = localStorage.getItem(SELECTED_PROJECT_KEY);

    if (storedProjects) {
      try {
        projects = JSON.parse(storedProjects);
      } catch (error) {
        console.error("Failed to load projects:", error);
        projects = [new Project("Inbox")];
      }
    } else {
      const defaultProject = new Project("Inbox");
      projects.push(defaultProject);
    }

    if (storedSelectedId && projects.find((p) => p.id === storedSelectedId)) {
      activeProjectId = storedSelectedId;
    } else {
      activeProjectId = projects[0].id;
    }

    app.save();
    view.renderProjects();
    view.renderTodos();
  },

  save: () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projects));
    localStorage.setItem(SELECTED_PROJECT_KEY, activeProjectId);
  },

  addNewProject: () => {
    const projectName = prompt("Enter project name:");
    if (projectName) {
      const newProject = new Project(projectName);
      projects.push(newProject);
      activeProjectId = newProject.id;
      app.save();
      view.renderProjects();
      view.renderTodos();
    }
  },

  switchProject: (projectId) => {
    activeProjectId = projectId;
    app.save();
    view.renderProjects();
    view.renderTodos();
  },

  addNewTodo: (formData) => {
    const activeProject = projects.find((p) => p.id === activeProjectId);
    if (activeProject) {
      const newTodo = new Todo(
        formData.title,
        formData.description,
        formData.date,
        formData.priority,
      );
      activeProject.tasks.push(newTodo);
      app.save();
      view.renderTodos();
      view.closeModal();
    }
  },

  toggleTodoStatus: (todoId) => {
    const activeProject = projects.find((p) => p.id === activeProjectId);
    if (activeProject) {
      const todo = activeProject.tasks.find((t) => t.id === todoId);
      if (todo) {
        todo.completed = !todo.completed;
        app.save();
        view.renderTodos();
      }
    }
  },

  deleteTodo: (todoId) => {
    const activeProject = projects.find((p) => p.id === activeProjectId);
    if (confirm("Are you sure you want to delete this todo?")) {
      if (activeProject) {
        activeProject.tasks = activeProject.tasks.filter(
          (t) => t.id !== todoId,
        );
        app.save();
        view.renderTodos();
      }
    }
  },
};

const view = {
  renderProjects: () => {
    elements.projectSelect.innerHTML = "";
    projects.forEach((project) => {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.name;
      if (project.id === activeProjectId) {
        option.selected = true;
      }
      elements.projectSelect.appendChild(option);
    });
  },

  renderTodos: () => {
    elements.todoList.innerHTML = "";
    const activeProject = projects.find((p) => p.id === activeProjectId);

    if (activeProject.tasks.length === 0) {
      elements.todoList.innerHTML = `
                <div style="text-align:center; padding: 2rem; color: #888;">
                    <p>No tasks yet. Enjoy your day! ☀️</p>
                </div>
            `;
      return;
    }

    activeProject.tasks.forEach((todo) => {
      if (!activeProject) return;
      const li = document.createElement("li");
      li.className = `todo-item priority-${todo.priority} ${todo.completed ? "completed" : ""}`;
      li.dataset.id = todo.id;

      li.innerHTML = `
                <div class="check-circle" data-action="check"></div>
                <div class="todo-text">
                    <p class="todo-title">${todo.title}</p>
                    <p class="todo-date">Due: ${todo.date || "No Date"}</p>
                    ${todo.description ? `<small style="color:#aaa;">${todo.description}</small>` : ""}
                </div>
                <button class="delete-btn" data-action="delete">&times;</button>
            `;

      elements.todoList.appendChild(li);
    });
  },

  openModal: () => {
    elements.modalWrapper.classList.remove("hidden");
    elements.inputTitle.focus();
  },

  closeModal: () => {
    elements.modalWrapper.classList.add("hidden");
    elements.todoForm.reset();
  },
};

// event listeners
document.addEventListener("DOMContentLoaded", () => {
  app.init();

  elements.newProjectBtn.addEventListener("click", () => {
    app.addNewProject();
  });

  elements.projectSelect.addEventListener("change", (e) => {
    app.switchProject(e.target.value);
  });

  elements.addTaskBtn.addEventListener("click", view.openModal);
  elements.cancelBtn.addEventListener("click", view.closeModal);

  elements.modalWrapper.addEventListener("click", (e) => {
    if (e.target === elements.modalWrapper) view.closeModal();
  });

  elements.todoForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = {
      title: elements.inputTitle.value,
      description: elements.inputDesc.value,
      date: elements.inputDate.value,
      priority: elements.inputPriority.value,
    };

    app.addNewTodo(formData);
  });

  elements.todoList.addEventListener("click", (e) => {
    const target = e.target;
    const todoItem = target.closest(".todo-item");

    if (!todoItem) return;

    const todoId = todoItem.dataset.id;

    if (
      target.dataset.action === ACTIONS.CHECK ||
      target.classList.contains("check-circle")
    ) {
      app.toggleTodoStatus(todoId);
    }

    if (target.dataset.action === ACTIONS.DELETE) {
      app.deleteTodo(todoId);
    }
  });
});
