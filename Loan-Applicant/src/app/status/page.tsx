'use client';

import { useState } from 'react';
import axios from 'axios';
import { MagnifyingGlassIcon, DocumentMagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function StatusPage() {
    const [id, setId] = useState('');
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await axios.get(`/api/check-status?id=${id}`);
            if (res.data.success) {
                setResult(res.data.data);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Application not found');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center pt-20 px-4">
            <Link href="/" className="mb-8 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                ← Back to Home
            </Link>

            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-secondary mb-2">
                Check Application Status
            </h1>
            <p className="text-muted-foreground mb-10 text-center">
                Enter your Application ID used during submission.
            </p>

            <div className="w-full max-w-md bg-card border border-border rounded-xl p-8 shadow-2xl">
                <form onSubmit={handleSearch} className="mb-8">
                    <label htmlFor="app-id" className="sr-only">Application ID</label>
                    <div className="relative">
                        <input
                            type="text"
                            id="app-id"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            placeholder="e.g. 192"
                            className="block w-full rounded-lg border-0 bg-muted/50 py-3 pl-4 pr-12 text-foreground shadow-sm ring-1 ring-inset ring-border placeholder:text-muted-foreground focus:ring-2 focus:ring-inset focus:ring-secondary sm:text-sm sm:leading-6"
                            required
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="absolute inset-y-0 right-0 flex items-center pr-3"
                        >
                            {loading ? (
                                <div className="h-5 w-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
                            ) : (
                                <div className="h-8 w-8 rounded-md bg-secondary flex items-center justify-center text-white hover:bg-secondary/90 transition-colors shadow-sm cursor-pointer">
                                    <MagnifyingGlassIcon className="h-4 w-4" />
                                </div>
                            )}
                        </button>
                    </div>
                </form>

                {error && (
                    <div className="rounded-md bg-red-500/10 p-4 border border-red-500/20 animate-fade-in-up">
                        <div className="flex">
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-red-500">Error</h3>
                                <div className="text-sm text-red-400 mt-1">{error}</div>
                            </div>
                        </div>
                    </div>
                )}

                {result && (
                    <div className="bg-muted/30 rounded-xl border border-border p-6 shadow-sm animate-fade-in-up">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                                <DocumentMagnifyingGlassIcon className="h-6 w-6" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-primary">Application Found</h2>
                                <p className="text-sm text-muted-foreground">ID: {result.id}</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-muted/50 rounded-lg p-4 border border-border">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Current Status</p>
                                <div className="text-xl font-bold text-primary">{result.status}</div>
                            </div>

                            <div className="bg-muted/30 rounded-lg p-4 border border-border">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Details</p>
                                <p className="text-sm text-foreground leading-relaxed">{result.description}</p>
                            </div>

                            <div className="flex justify-between items-center text-xs text-muted-foreground pt-2 px-1">
                                <span>Last Update:</span>
                                {/* Handle Date Display */}
                                <span className="font-medium">
                                    {result.lastUpdate ? new Date(result.lastUpdate).toLocaleDateString() : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
