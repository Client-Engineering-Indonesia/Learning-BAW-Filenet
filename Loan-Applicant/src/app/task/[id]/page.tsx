'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeftIcon,
    DocumentIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const formatCurrency = (val: any) => {
    if (!val) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(Number(val));
};

export default function TaskDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const router = useRouter();
    const [task, setTask] = useState<any>(null);
    const [role, setRole] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [comments, setComments] = useState('');

    useEffect(() => {
        if (id) fetchTaskDetail();
    }, [id]);

    const fetchTaskDetail = async () => {
        try {
            const res = await axios.get(`/api/tasks/${id}`);
            if (res.data.success) {
                setTask(res.data.task);
                setRole(res.data.role);
            }
        } catch (error) {
            router.push('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (action: 'Approve' | 'Reject') => {
        if (!confirm(`Confirm ${action}?`)) return;
        setSubmitting(true);
        try {
            await axios.post('/api/tasks/submit', {
                taskId: id,
                action,
                data: { comments } // No DSR passed back, just comments if any
            });
            alert('Success');
            router.push('/dashboard');
        } catch (error) {
            alert('Error submitting task');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" /></div>;
    if (!task) return null;

    const appData = task.appData || {};
    const analystData = task.analystData || {};

    // --- ANALYST UI ---
    if (role === 'ANALYST') {
        return (
            <div className="min-h-screen bg-gray-50 pb-20">
                <div className="bg-white border-b border-gray-200">
                    <div className="max-w-5xl mx-auto px-6 py-4">
                        <Link href="/dashboard" className="text-gray-500 hover:text-blue-600 flex items-center gap-1 text-sm mb-2">
                            <ArrowLeftIcon className="w-4 h-4" /> Back to List
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">Credit Analysis Review</h1>
                    </div>
                </div>

                <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                    <div className="lg:col-span-2 space-y-8">
                        {/* Data Nasabah */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                                <h2 className="text-sm font-bold text-gray-700 uppercase">Applicant Data</h2>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Name</label>
                                    <div className="text-base font-medium text-gray-900 pb-1">{appData.applicantName}</div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">ID Number</label>
                                    <div className="text-base font-medium text-gray-900 pb-1">{appData.applicantIdNumber}</div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Monthly Income</label>
                                    <div className="text-base font-medium text-gray-900 pb-1">{formatCurrency(appData.monthlyIncome)}</div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Loan Amount</label>
                                    <div className="text-base font-medium text-blue-600 pb-1">{formatCurrency(appData.requestedAmount)}</div>
                                </div>
                            </div>
                        </div>

                        {/* Documents */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                                <h2 className="text-sm font-bold text-gray-700 uppercase">Documents</h2>
                            </div>
                            <ul className="divide-y divide-gray-100">
                                {task.documents && task.documents.length > 0 ? (
                                    task.documents.map((doc: any, idx: number) => (
                                        <li key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                            <div className="flex items-center gap-3">
                                                <DocumentIcon className="w-5 h-5 text-gray-400" />
                                                <span className="text-sm font-medium text-blue-600">{doc.fileName}</span>
                                            </div>
                                            <div className="text-xs text-gray-400">{doc.mimeType}</div>
                                        </li>
                                    ))
                                ) : <li className="px-6 py-4 text-sm text-gray-500">No documents.</li>}
                            </ul>
                        </div>
                    </div>

                    {/* Right Side: System Analysis & Decision */}
                    <div className="space-y-6">

                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                                <CheckCircleIcon className="w-6 h-6" /> System Analysis
                            </h3>

                            <div className="space-y-4">
                                <div className="bg-white p-4 rounded-lg border border-blue-100">
                                    <div className="text-xs text-gray-500 uppercase font-bold">Debt Service Ratio (DSR)</div>
                                    <div className="text-3xl font-extrabold text-gray-900 mt-1">
                                        {analystData.dsr ? Number(analystData.dsr).toFixed(2) : '0'}%
                                    </div>
                                </div>

                                <div>
                                    <div className="text-xs text-gray-500 uppercase font-bold mb-1">System Recommendation</div>
                                    <div className="text-sm font-medium text-gray-800 bg-white p-2 rounded border border-gray-200">
                                        {analystData.systemDecision || 'Pending'}
                                    </div>
                                </div>

                                {/* Only show if data exists (per user request, these might be empty) */}
                                {analystData.isBlacklisted && (
                                    <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded border border-red-100">
                                        <ExclamationTriangleIcon className="w-5 h-5" />
                                        <span className="font-bold text-sm">BLACKLISTED</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Analyst Decision</h3>

                            <textarea
                                rows={3}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3 border mb-4"
                                placeholder="Optional comments..."
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => handleSubmit('Approve')}
                                    disabled={submitting}
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded shadow transition"
                                >
                                    Approve
                                </button>
                                <button
                                    onClick={() => handleSubmit('Reject')}
                                    disabled={submitting}
                                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded shadow transition"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    // --- MANAGER UI ---
    if (role === 'MANAGER') {
        return (
            <div className="min-h-screen bg-gray-50 pb-20">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="max-w-3xl mx-auto px-6 py-6">
                        <Link href="/dashboard" className="text-gray-500 hover:text-blue-600 text-sm mb-4 inline-block">← Back to Dashboard</Link>
                        <h1 className="text-2xl font-extrabold text-gray-900">Final Approval</h1>
                    </div>
                </div>

                <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
                    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-8 space-y-6">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Applicant Name</label>
                            <div className="text-xl font-bold text-gray-900">{appData.applicantName}</div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">Loan Amount</label>
                            <div className="text-xl font-bold text-blue-600">{formatCurrency(appData.requestedAmount)}</div>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                            <div className="text-sm font-medium text-green-800">Analyst Verification</div>
                            <div className="text-lg font-bold text-green-900 mt-1">
                                Verified (DSR: {analystData.dsr ? Number(analystData.dsr).toFixed(2) : 'N/A'}%)
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => handleSubmit('Approve')}
                        disabled={submitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold py-4 rounded-lg shadow-lg transition"
                    >
                        SETUJU & CAIRKAN DANA
                    </button>
                    <button
                        onClick={() => handleSubmit('Reject')}
                        disabled={submitting}
                        className="w-full bg-white hover:bg-gray-50 text-red-600 border border-red-200 text-lg font-bold py-4 rounded-lg shadow-sm transition"
                    >
                        Reject Application
                    </button>
                </div>
            </div>
        );
    }

    return <div>Access Denied</div>;
}
