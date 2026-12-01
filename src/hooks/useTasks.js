import { useState, useEffect } from "react";
import * as localTasks from "../api/localTasks";

const { VITE_API_URL } = import.meta.env;

export default function useTasks() {
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        const request = VITE_API_URL
            ? fetch(`${VITE_API_URL}/tasks`).then(res => res.json())
            : localTasks.getTasks();

        request
            .then(data => {
                console.log("Tasks:", data);
                setTasks(data);
            })
            .catch(error => console.error(error));
    }, []);

    const addTask = async newTask => {
        if (!VITE_API_URL) {
            const task = await localTasks.addTask(newTask);
            setTasks(prev => [...prev, task]);
            return;
        }

        const response = await fetch(`${VITE_API_URL}/tasks`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(newTask)
        });

        const { success, message, task } = await response.json();
        if (!success){
            throw new Error(message);
        }
        
        setTasks(prev => [...prev, task]);
    };

    const removeTask = async taskId => {
        if (!VITE_API_URL) {
            await localTasks.removeTask(taskId);
            setTasks(prev => prev.filter(t => t.id !== taskId));
            return;
        }

        const response = await fetch(`${VITE_API_URL}/tasks/${taskId}`, {
            method: "DELETE"
        })

        const { success, message } = await response.json();
        if (!success) throw new Error(message);
        setTasks(prev => prev.filter(t => t.id !== taskId))

    };

    const updateTask = async updatedTask => {
        if (!VITE_API_URL) {
            const task = await localTasks.updateTask(updatedTask);
            setTasks(prev => prev.map(oldTask => oldTask.id === task.id ? task : oldTask));
            return;
        }

        const response = await fetch(`${VITE_API_URL}/tasks/${updatedTask.id}`, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(updatedTask)
        });

        const { success, message, task: newTask } = await response.json();
        if (!success) throw new Error(message);

        setTasks(prev => prev.map(oldTask => oldTask.id === newTask.id ? newTask : oldTask));
    };


    return { tasks, addTask, removeTask, updateTask };
}