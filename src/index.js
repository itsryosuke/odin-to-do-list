import "./style.css";

class Task {
    constructor(title, description, dueDate, priority) {
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.id = self.crypto.randomUUID();
    }
}

class Project {
    constructor(title) {
        this.title = title;
        this.tasks = [];
        this.id = self.crypto.randomUUID();
    }
}

function appController() {
    const projects = [
        {title : "Default", id : "default", tasks : []}
    ];

    const addTask = (title, description, dueDate, priority, projectID) => {
        projects.find(obj => obj.id === projectID).tasks.push(
            new Task(title, description, dueDate, priority))
    }

    const editTask = (title, description, dueDate, priority, taskID, projectID) => {
        let task = projects.find(obj => obj.id === projectID).tasks.find(obj => obj.id === taskID);
        task.title = title;
        task.description = description;
        task.dueDate = dueDate;
        task.priority = priority;
    }

    const deleteTask = (taskID, projectID) => {
        let taskIndex = projects.find(obj => obj.id === projectID).tasks.findIndex(obj => obj.id === taskID);
        projects.find(obj => obj.id === projectID).tasks.splice(taskIndex, 1);
    }

    const addProject = (title) => {
        projects.push(new Project(title));
    }

    const deleteProject = (projectID) => {
        projects.splice(projects.findIndex(obj => obj.id === projectID), 1);
    }

    const getProjects = () => projects;

    const saveToStorage = () => {
        localStorage.setItem("projects", JSON.stringify(projects));
    }

    const retrieveFromStorage = () => {
        let parsedProjects = JSON.parse(localStorage.getItem("projects"));
        if (parsedProjects === null) {return}
        projects.length = 0;
        parsedProjects.forEach((project) => {
            projects.push(project);
        });
    }

    return {addProject, addTask, getProjects, editTask, deleteTask, deleteProject, saveToStorage, retrieveFromStorage};
}

function screenController() {
    const app = appController();
    const addProjectButton = document.querySelector("#add_project");
    const addTaskDialog = document.querySelector("#add_task_dialog");
    const addTaskButton = document.querySelector("#add_task");
    const addTaskForm = document.querySelector("#add_task_form");
    const editTaskDialog = document.querySelector("#edit_task_dialog");
    const editTaskForm = document.querySelector("#edit_task_form");

    addProjectButton.addEventListener("click", () => {
        let projectTitle = prompt("Enter a title for your new project (1-2 words)", "Project");
        if (projectTitle === null) {return}
        app.addProject(projectTitle);
        app.saveToStorage();
        renderProjects();
    });

    addTaskButton.addEventListener("click", () => {addTaskDialog.showModal()});

    const titleInputAdd = document.querySelector("#add_title");
    const descriptionInputAdd = document.querySelector("#add_description");
    const dueDateInputAdd = document.querySelector("#add_duedate");
    const priorityInputAdd = document.querySelector("#add_priority");
    let currentProjectID = "default";

    function addTask() {
        let taskTitle = titleInputAdd.value;
        let taskDescription = descriptionInputAdd.value;
        let taskDueDate = dueDateInputAdd.value;
        let taskPriority = priorityInputAdd.value;
        app.addTask(taskTitle, taskDescription, taskDueDate, taskPriority, currentProjectID);
        app.saveToStorage();
    }

    addTaskForm.addEventListener("submit", (event) => {
        event.preventDefault();
        addTask();
        renderTasks();
        addTaskDialog.close();
    });

    const renderProjects = () => {
        const projectList = document.querySelector("#projects");
        let projects = app.getProjects();
        projectList.textContent = "";

        projects.forEach((project) => {
            let li = document.createElement("li");
            let div = document.createElement("div");
            div.setAttribute("data-id", project.id);
            div.classList.add("project_card");

            let title = document.createElement("h3");
            title.textContent = project.title;
            div.appendChild(title);

            if (project.id !== "default") {
                let button = document.createElement("button");
                button.textContent = "X";
                button.setAttribute("data-id", project.id);
                button.addEventListener("click", (e) => {clickHandlerProject(e), deleteProjectAndRenderDefault()});
                div.appendChild(button);
            };

            li.appendChild(div);
            projectList.appendChild(li);
            projectList.addEventListener("click", viewProject);
        })
    }

    const renderTasks = () => {
        const taskList = document.querySelector("#tasks");
        let projects = app.getProjects();
        let tasks = projects.find((project) => project.id === currentProjectID).tasks;
        taskList.textContent = "";

        tasks.forEach((task) => {
            let li = document.createElement("li");
            let taskCard = document.createElement("div");
            taskCard.classList.add("task_card");
            let taskPriority = task.priority;
            switch (taskPriority) {
                case "High":
                    taskCard.classList.add("high_priority");
                    break;
                case "Medium":
                    taskCard.classList.add("medium_priority");
                    break;
                case "Low":
                    taskCard.classList.add("low_priority");
                    break; 
            }

            let leftDiv = document.createElement("div");
            let title = document.createElement("h3");
            title.textContent = task.title;
            leftDiv.appendChild(title);

            let middleDiv = document.createElement("div");
            let para = document.createElement("p");
            para.textContent = task.description;
            middleDiv.appendChild(para);

            let rightDiv = document.createElement("div");
            let date = document.createElement("p");
            date.textContent = task.dueDate;
            let editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.setAttribute("data-id", task.id);
            editButton.addEventListener("click", (e) => {clickHandlerTask(e), openEditForm()});
            let deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.setAttribute("data-id", task.id);
            deleteButton.addEventListener("click", (e) => {clickHandlerTask(e), deleteTaskAndRender()});
            rightDiv.appendChild(date);
            rightDiv.appendChild(editButton);
            rightDiv.appendChild(deleteButton);

            taskCard.appendChild(leftDiv);
            taskCard.appendChild(middleDiv);
            taskCard.appendChild(rightDiv);
            li.appendChild(taskCard);
            taskList.appendChild(li);
        })
    }

    function viewProject(project) {
        if (project.target.nodeName === "BUTTON") {return}
        if (project.target.nodeName === "H3") {currentProjectID = project.target.parentNode.dataset.id}
            else {currentProjectID = project.target.dataset.id};
        renderTasks();
    }

    const titleInputEdit = document.querySelector("#edit_title");
    const descriptionInputEdit = document.querySelector("#edit_description");
    const dueDateInputEdit = document.querySelector("#edit_duedate");
    const priorityInputEdit = document.querySelector("#edit_priority");
    let currentTaskID;

    function clickHandlerTask(e) {
        currentTaskID = e.target.dataset.id;
    }

    function clickHandlerProject(e) {
        currentProjectID = e.target.dataset.id;
    }

    function openEditForm() {
        editTaskDialog.showModal();
        let projects = app.getProjects();
        let task = projects.find(obj => obj.id === currentProjectID).tasks.find(obj => obj.id === currentTaskID);
        titleInputEdit.value = task.title;
        descriptionInputEdit.value = task.description;
        dueDateInputEdit.value = task.dueDate;
        priorityInputEdit.value = task.priority;
    }

    function editTask() {
        let taskTitle = titleInputEdit.value;
        let taskDescription = descriptionInputEdit.value;
        let taskDueDate = dueDateInputEdit.value;
        let taskPriority = priorityInputEdit.value;
        app.editTask(taskTitle, taskDescription, taskDueDate, taskPriority, currentTaskID, currentProjectID);
        app.saveToStorage();
    }

    editTaskForm.addEventListener("submit", (event) => {
        event.preventDefault();
        editTask();
        renderTasks();
        editTaskDialog.close();
    });

    function deleteTaskAndRender() {
        app.deleteTask(currentTaskID, currentProjectID);
        app.saveToStorage();
        renderTasks();
    }

    function deleteProjectAndRenderDefault() {
        app.deleteProject(currentProjectID);
        app.saveToStorage();
        renderProjects();
        currentProjectID = "default";
        renderTasks();
    }

    function initApp() {
        app.retrieveFromStorage();
        renderProjects();
        renderTasks();
    }

    initApp();

}

screenController();