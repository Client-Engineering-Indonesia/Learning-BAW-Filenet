"use client";
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { ArrowLeftOnRectangleIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import TaskList from '@/components/Analyst/TaskList';

export default function AnalystDashboard() {
    const router = useRouter();
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get('/api/analyst/tasks');
            if (res.data.success) {
                setTasks(res.data.tasks);
            } else {
                setError(res.data.message || "An unknown error occurred.");
            }
        } catch (error: any) {
            setError(error.response?.data?.message || "Failed to fetch tasks. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">

            {/* Navbar */}
            <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg flex items-center justify-center text-white shadow-sm bg-indigo-600 dark:bg-indigo-500">
                            <UserCircleIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-tight">
                                Analyst Portal
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium capitalize">
                                Workspace
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="group flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        <span>Logout</span>
                        <ArrowLeftOnRectangleIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Task Inbox</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage and review incoming loan applications</p>
                </div>

                {/* Task List Component */}
                <TaskList tasks={tasks} isLoading={loading} error={error} />

            </main>
        </div>
    );
}
