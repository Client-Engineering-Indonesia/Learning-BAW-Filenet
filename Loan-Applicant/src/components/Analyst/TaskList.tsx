"use client";
import React from 'react';
import { Clock, FileText, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface Task {
    taskId: number;
    name: string;
    desc: string;
    instanceId: number;
    status: string;
    priority: string;
    dueDate: string;
    isOverdue: boolean;
}

interface TaskListProps {
    tasks: Task[];
    isLoading: boolean;
    error: string | null;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, isLoading, error }) => {

    const formatDate = (dateString: string) => {
        if (!dateString) return "No Due Date";
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getPriorityClass = (priority: string) => {
        switch (priority?.toLowerCase()) {
            case 'highest': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-900';
            case 'high': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-900';
            case 'normal': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900';
            case 'low': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700';
            default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 animate-pulse">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-lg mr-4"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
                                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-xl">
                <div className="flex">
                    <div className="shrink-0">
                        <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800 dark:text-red-200">Error loading tasks</h3>
                        <p className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (tasks.length === 0) {
        return (
            <div className="text-center py-16 px-6 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 border-dashed">
                <div className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3">
                    <FileText className="h-full w-full" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">No tasks found</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">There are no active tasks assigned to you right now.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {tasks.map((task) => (
                <Link href={`/dashboard/analyst/task/${task.taskId}`} key={task.taskId} className="block group">
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200">
                        <div className="flex justify-between items-start">
                            <div className="flex items-start gap-4">
                                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 transition-colors">
                                    <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                        {task.name}
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                                        {task.desc}
                                    </p>
                                </div>
                            </div>
                            <div className={`text-xs font-semibold px-2.5 py-1 uppercase tracking-wide rounded-md ${getPriorityClass(task.priority)}`}>
                                {task.priority}
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-sm">
                            <div className="text-slate-500 dark:text-slate-400">
                                <span className="font-medium text-slate-700 dark:text-slate-300">ID:</span> {task.instanceId}
                            </div>
                            <div className="flex items-center">
                                <Clock className={`h-4 w-4 mr-1.5 ${task.isOverdue ? 'text-red-500 dark:text-red-400' : 'text-slate-400 dark:text-slate-500'}`} />
                                <span className={task.isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-600 dark:text-slate-300'}>
                                    {formatDate(task.dueDate)}
                                </span>
                            </div>
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    );
};

export default TaskList;
