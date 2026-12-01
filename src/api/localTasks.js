// Sostituisce il backend quando VITE_API_URL non è impostata (es. su GitHub Pages).
// Replica validazione, id e messaggi di errore di server.js, salvando in localStorage.

const STORAGE_KEY = "ex-react-task-manager:tasks";
const VALID_STATUSES = ["To do", "Doing", "Done"];

// Usata solo se localStorage non è disponibile
let memoryTasks = null;

function createInitialTasks() {
    const daysAgo = days => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    return [
        { title: "Comprare il latte", description: "Supermercato sotto casa", status: "To do", id: 1, createdAt: daysAgo(1) },
        { title: "Leggere un libro", description: "Capitolo 3", status: "To do", id: 2, createdAt: daysAgo(2) },
        { title: "Chiamare il dottore", description: "Prenotare visita annuale", status: "To do", id: 3, createdAt: daysAgo(3) },
        { title: "Completare progetto React", description: "Task Manager avanzato", status: "Doing", id: 4, createdAt: daysAgo(4) },
        { title: "Scrivere articolo", description: "Nuovo post su blog tecnico", status: "Doing", id: 5, createdAt: daysAgo(5) },
        { title: "Fare esercizio", description: "30 minuti di corsa", status: "Done", id: 6, createdAt: daysAgo(6) }
    ];
}

function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        memoryTasks = null;
    } catch {
        memoryTasks = tasks;
    }
}

function loadTasks() {
    if (memoryTasks) return memoryTasks;

    try {
        const tasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (Array.isArray(tasks)) return tasks;
    } catch {
        // localStorage non disponibile o dati corrotti: si riparte dai dati iniziali
    }

    const initialTasks = createInitialTasks();
    saveTasks(initialTasks);
    return initialTasks;
}

function validateTask(task) {
    const errors = [];
    if (typeof task.title !== "string" || task.title.trim() === "") {
        errors.push("Il campo 'title' è obbligatorio e deve essere una stringa non vuota.");
    }
    if (typeof task.description !== "string") {
        errors.push("Il campo 'description' deve essere una stringa.");
    }
    if (!VALID_STATUSES.includes(task.status)) {
        errors.push(`Il campo 'status' deve essere uno tra: ${VALID_STATUSES.join(", ")}.`);
    }
    if (errors.length > 0) throw new Error(errors.join(" "));
}

export async function getTasks() {
    return loadTasks();
}

export async function addTask(newTask) {
    validateTask(newTask);

    const tasks = loadTasks();
    const id = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
    const task = { ...newTask, id, createdAt: new Date().toISOString() };

    saveTasks([...tasks, task]);
    return task;
}

export async function updateTask(updatedTask) {
    validateTask(updatedTask);

    const tasks = loadTasks();
    const oldTask = tasks.find(t => t.id === updatedTask.id);
    if (!oldTask) throw new Error("Task non trovato.");

    const task = { ...oldTask, ...updatedTask };
    saveTasks(tasks.map(t => t.id === task.id ? task : t));
    return task;
}

export async function removeTask(taskId) {
    const tasks = loadTasks();
    if (!tasks.some(t => t.id === taskId)) throw new Error("Task non trovato.");

    saveTasks(tasks.filter(t => t.id !== taskId));
}
