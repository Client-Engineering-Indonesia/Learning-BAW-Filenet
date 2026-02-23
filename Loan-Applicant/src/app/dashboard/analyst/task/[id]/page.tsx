"use client";
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import {
    AlertTriangle,
    ArrowLeft,
    Banknote,
    CalendarDays,
    CheckCircle,
    Clock,
    DollarSign,
    Eye,
    FileText,
    ShieldCheck,
    UserCircle2,
    XCircle
} from 'lucide-react';

// TypeScript Interfaces matching the BAW response structure
interface Document {
    ecmDocumentId?: string;
    fileName: string;
    mimeType: string;
    base64Data?: string | null;
}

interface RiskResult {
    systemDecision: string;
    isBlacklisted: boolean;
    debtServiceRatio: number;
    notes?: string;
}

interface CurrentApplication {
    applicantName: string;
    applicationStatus: string;
    requestedAmount: number;
    loanTenureMonth: number;
    monthlyIncome: number;
    documentKTP?: Document | null;
    documentSlipGaji?: Document | null;
    riskResult: RiskResult;
}

interface TaskDetails {
    taskId: string;
    displayName: string;
    state: string;
    priorityName: string;
    dueTime: string;
    data?: {
        variables: {
            submissionChannel?: string;
            currentApplication?: CurrentApplication;
        };
    };
}

export default function AnalystTaskDetail() {
    const params = useParams();
    const router = useRouter();
    const taskId = Array.isArray(params?.id) ? params.id[0] : params?.id;

    const [task, setTask] = useState<TaskDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<'KTP' | 'SlipGaji' | null>(null);

    useEffect(() => {
        if (taskId) {
            fetchTaskDetail(taskId);
        }
    }, [taskId]);

    const fetchTaskDetail = async (id: string) => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`/api/analyst/task/${id}`);
            if (res.data.success) {
                const taskData = res.data.task;
                const appData = taskData.data?.variables?.currentApplication;

                setTask(taskData);

                // Auto-select first available document
                if (hasDocument(appData?.documentKTP)) {
                    setSelectedDocument('KTP');
                } else if (hasDocument(appData?.documentSlipGaji)) {
                    setSelectedDocument('SlipGaji');
                }
            } else {
                setError(res.data.message || "Failed to load task");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "An error occurred while fetching task details.");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (decision: 'APPROVE' | 'REJECT') => {
        if (!notes.trim() && decision === 'REJECT') {
            setError('Rejection reason is required');
            return;
        }

        setSubmitting(true);
        try {
            const res = await axios.put(`/api/analyst/task/${taskId}/finish`, {
                decision,
                notes
            });

            if (res.data.success) {
                // Show success message
                alert(`Task ${decision === 'APPROVE' ? 'approved' : 'rejected'} successfully`);
                router.push('/dashboard/analyst');
            } else {
                setError(res.data.message || "Failed to submit decision");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Error submitting decision");
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' });
    };

    // Loading State
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-blue-600 rounded-full border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-lg font-medium text-gray-700">Loading Task Details...</p>
                </div>
            </div>
        );
    }

    // Error State
    if (error && !task) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center p-8 bg-white shadow-md rounded-lg">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
                    <h2 className="mt-4 text-xl font-bold text-gray-800">Failed to Load Task</h2>
                    <p className="mt-2 text-gray-600">{error}</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const appData = task?.data?.variables?.currentApplication;
    const isLegacyTask = !hasDocument(appData?.documentKTP);

    // Legacy Task Card (Manual Input)
    if (isLegacyTask && appData) {
        return (
            <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
                <div className="max-w-2xl mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 mb-6"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Task Inbox
                    </button>

                    <div className="bg-white shadow-xl rounded-2xl p-8 text-center">
                        <div className="inline-block p-4 bg-yellow-100 rounded-full mb-4">
                            <AlertTriangle className="h-12 w-12 text-yellow-600" />
                        </div>

                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Legacy Task Detected</h1>
                        <p className="text-gray-600 mb-6">
                            This loan application was submitted through manual entry and requires processing in the IBM Process Portal.
                        </p>

                        <div className="bg-gray-50 rounded-lg p-4 mb-8">
                            <p className="text-sm text-gray-600 mb-2">Applicant: <span className="font-semibold text-gray-900">{appData.applicantName}</span></p>
                            <p className="text-sm text-gray-600">Requested Amount: <span className="font-semibold text-gray-900">{formatCurrency(appData.requestedAmount)}</span></p>
                        </div>

                        <button
                            onClick={() => {
                                if (!taskId) return;
                                // Open launch endpoint in new window
                                const width = 1200;
                                const height = 800;
                                const left = (window.screen.width - width) / 2;
                                const top = (window.screen.height - height) / 2;

                                const features = [
                                    `width=${width}`,
                                    `height=${height}`,
                                    `left=${left}`,
                                    `top=${top}`,
                                    'toolbar=yes',
                                    'location=yes',
                                    'status=yes',
                                    'menubar=yes',
                                    'scrollbars=yes',
                                    'resizable=yes'
                                ].join(',');

                                window.open(`/api/analyst/task/${taskId}/launch`, 'BAWLauncher', features);
                            }}
                            disabled={!taskId}
                            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition disabled:bg-indigo-300"
                        >
                            Open Task in Process Portal
                            <ArrowLeft className="h-4 w-4 ml-2 rotate-180" />
                        </button>
                        {!taskId && (
                            <p className="text-xs text-gray-500 mt-3">
                                Task ID not available.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Digital Task UI (Full Split View)
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 mb-6 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Task Inbox
                </button>

                {task && appData && (
                    <div className="bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                        {/* Header */}
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{task.displayName || 'Task'}</h1>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2 text-sm">
                                <p className="text-slate-600 dark:text-slate-400">Status: <span className="font-semibold text-indigo-600 dark:text-indigo-400 capitalize">{(task.state || 'PENDING').replace('STATE_', '').toLowerCase()}</span></p>
                                <p className="text-slate-600 dark:text-slate-400">Priority: <span className="font-semibold text-slate-800 dark:text-slate-200">{task.priorityName || 'Normal'}</span></p>
                                <div className="flex items-center text-slate-600 dark:text-slate-400">
                                    <Clock className="h-4 w-4 mr-1.5 text-slate-400 dark:text-slate-500" />
                                    Due: <span className="font-semibold text-slate-800 dark:text-slate-200 ml-1">{formatDate(task.dueTime || '')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Left Column: Main Details */}
                            <div className="lg:col-span-2 space-y-8">
                                {/* Applicant & Loan Details */}
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-4 flex items-center gap-2">
                                        <div className="h-1 w-6 bg-indigo-500 rounded-full"></div>
                                        Application Details
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <InfoCard icon={UserCircle2} title="Applicant Name" value={appData.applicantName} />
                                        <InfoCard icon={Banknote} title="Monthly Income" value={formatCurrency(appData.monthlyIncome)} />
                                        <InfoCard icon={DollarSign} title="Requested Amount" value={formatCurrency(appData.requestedAmount)} />
                                        <InfoCard icon={CalendarDays} title="Loan Tenure" value={`${appData.loanTenureMonth} months`} />
                                    </div>
                                </div>

                                {/* Documents Section */}
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-4 flex items-center gap-2">
                                        <div className="h-1 w-6 bg-indigo-500 rounded-full"></div>
                                        Supporting Documents
                                    </h2>

                                    {/* Document Tabs */}
                                    <div className="flex gap-2 mb-4 flex-wrap">
                                        {hasDocument(appData.documentKTP) && (
                                            <button
                                                onClick={() => setSelectedDocument('KTP')}
                                                className={`px-4 py-2 rounded-lg font-medium transition text-sm ${selectedDocument === 'KTP'
                                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                    }`}
                                            >
                                                <Eye className="h-4 w-4 mr-1.5 inline" />
                                                KTP (ID Card)
                                            </button>
                                        )}

                                        {hasDocument(appData.documentSlipGaji) && (
                                            <button
                                                onClick={() => setSelectedDocument('SlipGaji')}
                                                className={`px-4 py-2 rounded-lg font-medium transition text-sm ${selectedDocument === 'SlipGaji'
                                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                    }`}
                                            >
                                                <Eye className="h-4 w-4 mr-1.5 inline" />
                                                Slip Gaji (Salary Slip)
                                            </button>
                                        )}
                                    </div>

                                    {/* Document Viewer */}
                                    {selectedDocument && (
                                        <DocumentViewer
                                            document={selectedDocument === 'KTP' ? appData.documentKTP : appData.documentSlipGaji}
                                        />
                                    )}

                                    {!selectedDocument && (
                                        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-12 text-center bg-slate-50 dark:bg-slate-900/50">
                                            <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                                            <p className="text-slate-600 dark:text-slate-400 font-medium">No documents selected</p>
                                        </div>
                                    )}
                                </div>

                                {/* Analyst Decision Section */}
                                <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-4">Analyst Decision</h2>

                                    {error && (
                                        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                            <p className="text-sm text-red-700 dark:text-red-300 font-medium flex items-center gap-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                {error}
                                            </p>
                                        </div>
                                    )}

                                    <div className="mb-6">
                                        <label htmlFor="notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Notes {appData.riskResult.systemDecision === 'Rejected' && <span className="text-red-500">*</span>}
                                        </label>
                                        <textarea
                                            id="notes"
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            disabled={submitting}
                                            className="w-full p-4 border border-slate-300 dark:border-slate-700 rounded-xl shadow-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition disabled:bg-slate-50 disabled:text-slate-500 dark:disabled:bg-slate-800"
                                            rows={5}
                                            placeholder="Add your detailed verification notes here..."
                                        ></textarea>
                                    </div>

                                    <div className="flex justify-end gap-4">
                                        <button
                                            onClick={() => handleAction('REJECT')}
                                            disabled={submitting}
                                            className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg shadow-sm hover:bg-red-700 disabled:bg-red-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition"
                                        >
                                            {submitting ? 'Processing...' : 'Reject Application'}
                                        </button>
                                        <button
                                            onClick={() => handleAction('APPROVE')}
                                            disabled={submitting}
                                            className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg shadow-sm hover:bg-indigo-700 disabled:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                                        >
                                            {submitting ? 'Processing...' : 'Approve Application'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Risk Analysis */}
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 h-fit">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-6 flex items-center">
                                    <ShieldCheck className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" />
                                    Risk Analysis
                                </h2>
                                <div className="space-y-6">
                                    {/* System Decision Badge */}
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">System Decision</p>
                                        <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${appData.riskResult.systemDecision === 'Approved'
                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800'
                                            : appData.riskResult.systemDecision === 'Rejected'
                                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800'
                                                : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800'
                                            }`}>
                                            {appData.riskResult.systemDecision === 'Approved' && <CheckCircle className="h-4 w-4 mr-2" />}
                                            {appData.riskResult.systemDecision === 'Rejected' && <XCircle className="h-4 w-4 mr-2" />}
                                            {appData.riskResult.systemDecision}
                                        </div>
                                    </div>

                                    <RiskInfo
                                        title="Blacklisted"
                                        value={appData.riskResult.isBlacklisted ? 'Yes' : 'No'}
                                        isAlert={appData.riskResult.isBlacklisted}
                                    />
                                    <RiskInfo
                                        title="Debt-to-Service Ratio"
                                        value={`${appData.riskResult.debtServiceRatio.toFixed(2)}%`}
                                    />

                                    {appData.riskResult.notes && (
                                        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">System Notes</p>
                                            <p className="text-sm text-slate-700 dark:text-slate-300 italic">{appData.riskResult.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Helper Components
const InfoCard = ({ icon: Icon, title, value }: { icon: React.ElementType, title: string, value: string | number }) => (
    <div className="flex items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
        <div className="shrink-0 h-10 w-10 flex items-center justify-center bg-white dark:bg-slate-700 rounded-lg shadow-sm mr-4 text-slate-500 dark:text-slate-400">
            <Icon className="h-5 w-5" />
        </div>
        <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
            <p className="font-bold text-slate-900 dark:text-slate-100 text-base">{value}</p>
        </div>
    </div>
);

const RiskInfo = ({ title, value, isAlert = false }: { title: string, value: string | number, isAlert?: boolean }) => (
    <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className={`font-bold text-md ${isAlert ? 'text-red-600' : 'text-gray-800'}`}>
            {value}
        </p>
    </div>
);

const DocumentViewer = ({ document }: { document?: Document | null }) => {
    const [objectUrl, setObjectUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!document?.base64Data) {
            setObjectUrl(null);
            return;
        }

        const base64 = normalizeBase64(document.base64Data);
        const mimeType = resolveMimeType(document);
        const blob = base64ToBlob(base64, mimeType);
        const url = URL.createObjectURL(blob);

        setObjectUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [document]);

    if (!document) {
        return (
            <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-8 text-center bg-slate-50 dark:bg-slate-900/50">
                <AlertTriangle className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-600 dark:text-slate-400 font-medium">No document selected</p>
            </div>
        );
    }

    if (!document.base64Data) {
        return (
            <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-8 text-center bg-slate-50 dark:bg-slate-900/50">
                <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
                <p className="text-slate-600 dark:text-slate-400 font-medium">No document data available</p>
                <p className="text-slate-500 dark:text-slate-500 text-sm mt-1">{document.fileName || 'Document'}</p>
                <p className="text-slate-400 dark:text-slate-600 text-xs mt-2">Filename: {document.fileName}</p>
                <p className="text-slate-400 dark:text-slate-600 text-xs">MimeType: {document.mimeType}</p>
            </div>
        );
    }

    const mimeType = resolveMimeType(document);

    if (mimeType.startsWith('image/') && objectUrl) {
        return (
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-900/50">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
                    <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{document.fileName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{mimeType}</p>
                    </div>
                </div>
                <div className="p-4 flex justify-center max-h-96 overflow-auto">
                    <img
                        src={objectUrl}
                        alt={document.fileName}
                        className="max-w-full h-auto rounded"
                    />
                </div>
            </div>
        );
    }

    if (mimeType === 'application/pdf' && objectUrl) {
        return (
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-900/50">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
                    <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{document.fileName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">PDF Document</p>
                    </div>
                </div>
                <div className="p-4">
                    <iframe
                        src={objectUrl}
                        title={document.fileName}
                        className="rounded w-full h-150"
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-8 text-center bg-slate-50 dark:bg-slate-900/50">
            <FileText className="h-12 w-12 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-700 dark:text-slate-300 font-medium">Preview not supported</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{document.fileName}</p>
        </div>
    );
};

const hasDocument = (doc?: Document | null) => {
    return Boolean(doc?.base64Data || doc?.ecmDocumentId);
};

const normalizeBase64 = (value: string) => {
    const marker = 'base64,';
    const index = value.indexOf(marker);
    return index >= 0 ? value.slice(index + marker.length) : value;
};

const resolveMimeType = (document: Document) => {
    let mimeType = document.mimeType || 'application/octet-stream';
    if (mimeType !== 'application/octet-stream') return mimeType;

    const ext = document.fileName?.toLowerCase().split('.').pop();
    const mimeMap: Record<string, string> = {
        pdf: 'application/pdf',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        gif: 'image/gif'
    };
    return ext && mimeMap[ext] ? mimeMap[ext] : mimeType;
};

const base64ToBlob = (base64: string, mimeType: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
};
