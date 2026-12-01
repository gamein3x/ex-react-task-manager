import { Link } from "react-router-dom"
import { useGlobalContext } from "../context/GlobalContext.jsx";
import { useState, useMemo, useCallback } from "react";
import TaskRow from "../components/TaskRow.jsx";


// Funzione di debounce

function debounce(callback, delay) {
    let timer;
    return (value) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            callback(value);
        }, delay)
    }
}

export default function TaskList() {

    const { tasks } = useGlobalContext();

    const [sortBy, setSortBy] = useState("createdAt");
    const [sortOrder, setSortOrder] = useState(1);
    const [searchQueary, setSearchQueary] = useState("");

    const debounceSearch = useCallback(debounce(setSearchQueary, 500), []);

    const sortIcon = sortOrder === 1 ? "↓" : "↑";

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(prev => prev*-1);
        } else {
            setSortBy(field);
            setSortOrder(1);
        }
    };

    const sortedTask = useMemo(() => {
        return [...tasks]
        .filter(t => t.title.toLowerCase().includes(searchQueary.toLowerCase()))
        .sort((a, b) => {
            let comparison;

            if(sortBy === "title") {
                comparison = a.title.localeCompare(b.title);
            } else if (sortBy === "status") {
                const statusOptions = ["To do", "Doing", "Done"];
                const indexA = statusOptions.indexOf(a.status);
                const indexB = statusOptions.indexOf(b.status);
                comparison = indexA - indexB;
            } else if (sortBy === "createdAt") {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                comparison = dateA - dateB;
            }

            return comparison * sortOrder;
        })
        
        
    }, [tasks, sortBy, sortOrder, searchQueary]);

    return <>
        <h1>TaskList Page</h1>

        <input type="text" 
        placeholder="Cerca una task" 
        onChange={e => debounceSearch(e.target.value)}
        />

        <table>
            <thead>
                <tr>
                    <th className="thead-name" onClick={() => handleSort("title")}>Nome<span className="sort-arrow">{sortBy === "title" && sortIcon}</span></th>
                    <th className="table-head" onClick={() => handleSort("status")}>Status<span className="sort-arrow">{sortBy === "status" && sortIcon}</span></th>
                    <th className="table-head" onClick={() => handleSort("createdAt")}>Data di creazione<span className="sort-arrow">{sortBy === "createdAt" && sortIcon}</span></th>
                </tr>
            </thead>
            <tbody>
                {sortedTask.map(task => (
                    <TaskRow key={task.id} task={task} />
                ))}
            </tbody>
        </table>

        <Link to={"/"}>
            <button> Go Back </button>
        </Link>
    </>
};