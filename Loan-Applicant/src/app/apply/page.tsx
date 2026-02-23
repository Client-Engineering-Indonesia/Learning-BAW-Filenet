'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { DocumentTextIcon, CloudArrowUpIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function ApplyPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [successId, setSuccessId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        idNumber: '',
        income: '',
        amount: '',
        tenure: '12',
    });

    const [files, setFiles] = useState<{ [key: string]: { file: File, base64: string } }>({});

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>, docType: string) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // Convert to Base64
            const reader = new FileReader();
            reader.onloadend = () => {
                setFiles(prev => ({
                    ...prev,
                    [docType]: {
                        file: file,
                        base64: reader.result as string
                    }
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Prepare file payload
            const filePayload = Object.keys(files).map(key => ({
                fileName: files[key].file.name,
                fileContentBase64: files[key].base64,
                mimeType: files[key].file.type
            }));

            const payload = {
                ...formData,
                files: filePayload
            };

            const res = await axios.post('/api/submit-application', payload);

            if (res.data.success) {
                setSuccessId(res.data.applicationId);
                window.scrollTo(0, 0);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to submit application. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (successId) {
        return (
            <div className="min-h-screen bg-muted flex items-center justify-center p-4">
                <div className="bg-card max-w-lg w-full rounded-2xl shadow-xl p-8 border border-border text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-6">
                        <CheckCircleIcon className="h-10 w-10 text-green-600" aria-hidden="true" />
                    </div>
                    <h2 className="text-3xl font-bold text-primary mb-2">Application Submitted!</h2>
                    <p className="text-muted-foreground mb-6">
                        Your application has been received successfully.
                    </p>
                    <div className="bg-secondary/10 rounded-lg p-4 mb-8">
                        <p className="text-sm text-secondary font-medium uppercase tracking-wide">Application ID</p>
                        <p className="text-3xl font-mono font-bold text-primary mt-1">{successId}</p>
                    </div>
                    <p className="text-sm text-muted-foreground mb-8">
                        Please save this ID to track your status later.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Link
                            href="/"
                            className="px-6 py-2.5 rounded-lg bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
                        >
                            Return Home
                        </Link>
                        <Link
                            href="/status"
                            className="px-6 py-2.5 rounded-lg bg-secondary text-white font-medium hover:bg-secondary/90 transition-colors shadow-sm"
                        >
                            Track Status
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="mb-8">
                    <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                        ← Back to Home
                    </Link>
                    <h1 className="mt-4 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                        Loan Application
                    </h1>
                    <p className="mt-2 text-lg text-muted-foreground">
                        Complete the form below to apply for secure financing.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8 bg-card shadow-lg rounded-2xl p-8 border border-border">

                    {/* Section 1: Personal Info */}
                    <div className="border-b border-border pb-8">
                        <h2 className="text-xl font-semibold leading-7 text-primary mb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">1</span>
                            Personal Details
                        </h2>
                        <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label htmlFor="name" className="block text-sm font-medium leading-6 text-foreground">
                                    Full Name (as per ID)
                                </label>
                                <div className="mt-2">
                                    <input
                                        type="text"
                                        name="name"
                                        id="name"
                                        required
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="block w-full rounded-md border-0 py-2.5 px-3 text-foreground shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-secondary sm:text-sm sm:leading-6 bg-background"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="idNumber" className="block text-sm font-medium leading-6 text-foreground">
                                    ID Number (NIK)
                                </label>
                                <div className="mt-2">
                                    <input
                                        type="text"
                                        name="idNumber"
                                        id="idNumber"
                                        required
                                        value={formData.idNumber}
                                        onChange={handleInputChange}
                                        className="block w-full rounded-md border-0 py-2.5 px-3 text-foreground shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-secondary sm:text-sm sm:leading-6 bg-background"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Financial Info */}
                    <div className="border-b border-border pb-8">
                        <h2 className="text-xl font-semibold leading-7 text-primary mb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">2</span>
                            Financial Information
                        </h2>
                        <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
                            <div>
                                <label htmlFor="income" className="block text-sm font-medium leading-6 text-foreground">
                                    Monthly Income
                                </label>
                                <div className="mt-2 relative rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">Rp</span>
                                    </div>
                                    <input
                                        type="number"
                                        name="income"
                                        id="income"
                                        required
                                        value={formData.income}
                                        onChange={handleInputChange}
                                        className="block w-full rounded-md border-0 py-2.5 pl-10 px-3 text-foreground ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-secondary sm:text-sm sm:leading-6 bg-background"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="amount" className="block text-sm font-medium leading-6 text-foreground">
                                    Requested Amount
                                </label>
                                <div className="mt-2 relative rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">Rp</span>
                                    </div>
                                    <input
                                        type="number"
                                        name="amount"
                                        id="amount"
                                        required
                                        value={formData.amount}
                                        onChange={handleInputChange}
                                        className="block w-full rounded-md border-0 py-2.5 pl-10 px-3 text-foreground ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-secondary sm:text-sm sm:leading-6 bg-background"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="tenure" className="block text-sm font-medium leading-6 text-foreground">
                                    Loan Tenure (Months)
                                </label>
                                <div className="mt-2">
                                    <select
                                        id="tenure"
                                        name="tenure"
                                        value={formData.tenure}
                                        onChange={handleInputChange}
                                        className="block w-full rounded-md border-0 py-2.5 px-3 text-foreground shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-secondary sm:text-sm sm:leading-6 bg-background"
                                    >
                                        {[12, 24, 36, 48, 60].map((m) => (
                                            <option key={m} value={m}>{m} Months</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Documents */}
                    <div className="pb-4">
                        <h2 className="text-xl font-semibold leading-7 text-primary mb-4 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm">3</span>
                            Documents Required
                        </h2>
                        <div className="space-y-6">
                            {['ktp', 'salary_slip'].map((docType) => (
                                <div key={docType} className="col-span-full">
                                    <label htmlFor={`file-${docType}`} className="block text-sm font-medium leading-6 text-foreground mb-2 capitalize">
                                        Upload {docType.replace('_', ' ')}
                                    </label>
                                    <div className={`mt-2 flex justify-center rounded-lg border border-dashed px-6 py-8 transition-colors ${files[docType] ? 'border-secondary bg-secondary/5' : 'border-gray-900/25'}`}>
                                        <div className="text-center">
                                            {files[docType] ? (
                                                <div className="flex flex-col items-center">
                                                    <CheckCircleIcon className="mx-auto h-10 w-10 text-secondary" aria-hidden="true" />
                                                    <div className="mt-2 text-sm text-foreground font-medium">{files[docType].file.name}</div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newFiles = { ...files };
                                                            delete newFiles[docType];
                                                            setFiles(newFiles);
                                                        }}
                                                        className="mt-2 text-xs text-red-600 hover:text-red-500 font-medium"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <CloudArrowUpIcon className="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
                                                    <div className="mt-4 flex text-sm leading-6 text-gray-600 justify-center">
                                                        <label
                                                            htmlFor={`file-${docType}`}
                                                            className="relative cursor-pointer rounded-md font-semibold text-secondary hover:text-secondary/80 focus-within:outline-none focus-within:ring-2 focus-within:ring-secondary focus-within:ring-offset-2"
                                                        >
                                                            <span>Upload a file</span>
                                                            <input
                                                                id={`file-${docType}`}
                                                                name={`file-${docType}`}
                                                                type="file"
                                                                className="sr-only"
                                                                accept="image/*,.pdf"
                                                                onChange={(e) => handleFileChange(e, docType)}
                                                            />
                                                        </label>
                                                        <p className="pl-1">or drag and drop</p>
                                                    </div>
                                                    <p className="text-xs leading-5 text-gray-600">PDF, PNG, JPG up to 5MB</p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-border flex items-center justify-end gap-x-6">
                        <Link href="/" className="text-sm font-semibold leading-6 text-foreground hover:text-primary">
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-md bg-secondary px-8 py-3 text-sm font-semibold text-white shadow-sm hover:bg-secondary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:opacity-50 disabled:cursor-not-allowed min-w-[120px]"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                                    Submitting...
                                </div>
                            ) : 'Submit Application'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
