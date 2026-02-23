'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    User,
    CreditCard,
    Calendar,
    DollarSign,
    TrendingUp,
    AlertTriangle
} from 'lucide-react';

interface CurrentApplication {
    requestId: string;
    applicantName: string;
    applicantIdNumber: string;
    monthlyIncome: number;
    requestedAmount: number;
    loanTenureMonth: number;
    applicationStatus: string;
    riskResult: {
        systemDecision: string;
        isBlacklisted: boolean;
        debtServiceRatio: number;
        notes: string;
        autoRejectReason: string;
    };
}

interface TaskDetails {
    taskId: string;
    displayName: string;
    state: string;
    priorityName: string;
    dueTime: string;
    currentApplication: CurrentApplication;
}

export default function ManagerTaskDetail({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const [task, setTask] = useState<TaskDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [taskId, setTaskId] = useState('');

    useEffect(() => {
        params.then(p => {
            setTaskId(p.id);
            fetchTaskDetail(p.id);
        });
    }, []);

    const fetchTaskDetail = async (id: string) => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/manager/task/${id}`);
            setTask(response.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch task details');
            console.error('Fetch task detail error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (decision: 'APPROVE' | 'REJECT') => {
        const confirmed = confirm(
            `Are you sure you want to ${decision === 'APPROVE' ? 'APPROVE' : 'REJECT'} this loan application?`
        );

        if (!confirmed) return;

        try {
            setSubmitting(true);
            await axios.put(`/api/manager/task/${taskId}/finish`, {
                decision
            });

            alert(`Application ${decision === 'APPROVE' ? 'approved' : 'rejected'} successfully!`);
            router.push('/dashboard/manager');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to complete action');
            console.error('Action error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-purple-50 to-indigo-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading task details...</p>
                </div>
            </div>
        );
    }

    if (error || !task) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-purple-50 to-indigo-100">
                <div className="text-center">
                    <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <p className="text-xl text-gray-700">{error || 'Task not found'}</p>
                    <button
                        onClick={() => router.push('/dashboard/manager')}
                        className="mt-4 text-purple-600 hover:text-purple-700"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const { currentApplication } = task;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/dashboard/manager')}
                        className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </button>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Final Approval</h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-1">Review and approve or reject the loan application.</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="px-4 py-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                                <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Request ID</span>
                                <p className="font-mono text-slate-900 dark:text-slate-100">{currentApplication.requestId}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content - Left Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Applicant Information */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                                    <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    Applicant Information
                                </h2>
                            </div>
                            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Applicant Name</label>
                                    <p className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                                        {currentApplication.applicantName || '-'}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">ID Number</label>
                                    <p className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1 font-mono">
                                        {currentApplication.applicantIdNumber || '-'}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Monthly Income</label>
                                    <p className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                                        {formatCurrency(currentApplication.monthlyIncome || 0)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Submitted Date</label>
                                    <p className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                                        {new Date().toLocaleDateString()} {/* Mock date if not available */}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Loan Details */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    Loan Details
                                </h2>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Amount</label>
                                        <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                                            {formatCurrency(currentApplication.requestedAmount || 0)}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tenure</label>
                                        <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                                            {currentApplication.loanTenureMonth || 0} <span className="text-lg font-medium text-slate-500 dark:text-slate-400">months</span>
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verification Status</label>
                                    <div className="mt-2">
                                        <span className={`px-3 py-1.5 rounded-full text-sm font-bold inline-flex items-center gap-2 ${currentApplication.applicationStatus?.includes('APPROVED')
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800'
                                                : currentApplication.applicationStatus?.includes('REJECTED')
                                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800'
                                                    : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800'
                                            }`}>
                                            {currentApplication.applicationStatus?.includes('APPROVED') && <CheckCircle className="w-4 h-4" />}
                                            {currentApplication.applicationStatus?.includes('REJECTED') && <XCircle className="w-4 h-4" />}
                                            {currentApplication.applicationStatus || 'Pending'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4 pt-4">
                            <button
                                onClick={() => handleAction('REJECT')}
                                disabled={submitting}
                                className="flex-1 flex items-center justify-center gap-2 bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 border-2 border-red-100 dark:border-red-900/50 px-6 py-4 rounded-xl font-bold text-lg hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
                            >
                                <XCircle className="w-6 h-6" />
                                {submitting ? 'Processing...' : 'REJECT'}
                            </button>
                            <button
                                onClick={() => handleAction('APPROVE')}
                                disabled={submitting}
                                className="flex-2 flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                            >
                                <CheckCircle className="w-6 h-6" />
                                {submitting ? 'Processing...' : 'APPROVE & DISBURSE'}
                            </button>
                        </div>
                    </div>

                    {/* Right Column - Risk Analysis */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden sticky top-8">
                            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    Risk Analysis
                                </h2>
                            </div>
                            <div className="p-6 space-y-6">
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">System Decision</label>
                                    <div className="mt-2">
                                        <span className={`px-4 py-1.5 rounded-full text-sm font-bold inline-flex items-center gap-2 ${currentApplication.riskResult?.systemDecision?.includes('Approved')
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800'
                                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800'
                                            }`}>
                                            {currentApplication.riskResult?.systemDecision?.includes('Approved') ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                                            {currentApplication.riskResult?.systemDecision || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Debt Service Ratio</label>
                                    <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-50">
                                        {((currentApplication.riskResult?.debtServiceRatio || 0)).toFixed(2)}%
                                    </div>
                                    <div className="mt-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full ${(currentApplication.riskResult?.debtServiceRatio || 0) > 0.4
                                                    ? 'bg-red-500'
                                                    : (currentApplication.riskResult?.debtServiceRatio || 0) > 0.3
                                                        ? 'bg-yellow-500'
                                                        : 'bg-green-500'
                                                }`}
                                            style={{ width: `${Math.min((currentApplication.riskResult?.debtServiceRatio || 0) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Threshold: 40%</p>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Blacklist Status</label>
                                    <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                        {currentApplication.riskResult?.isBlacklisted ? (
                                            <span className="text-red-600 dark:text-red-400 font-bold flex items-center gap-2">
                                                <AlertTriangle className="w-5 h-5" />
                                                Blacklisted
                                            </span>
                                        ) : (
                                            <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-2">
                                                <CheckCircle className="w-5 h-5" />
                                                Clear
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {currentApplication.riskResult?.notes && (
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Analyst Notes</label>
                                        <div className="mt-2 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl border border-yellow-100 dark:border-yellow-900/30">
                                            <p className="text-sm text-yellow-800 dark:text-yellow-200 italic">
                                                "{currentApplication.riskResult.notes}"
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {currentApplication.riskResult?.autoRejectReason && (
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Auto-Reject Reason</label>
                                        <div className="mt-2 p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
                                            <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                                                {currentApplication.riskResult.autoRejectReason}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
