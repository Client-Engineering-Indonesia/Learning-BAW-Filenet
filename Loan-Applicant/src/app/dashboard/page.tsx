"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
    const router = useRouter();

    useEffect(() => {
        // Check role and redirect accordingly
        const cookies = document.cookie.split(';');
        const roleCookie = cookies.find(c => c.trim().startsWith('role='));
        const userRole = roleCookie?.split('=')[1];

        if (userRole === 'MANAGER') {
            router.push('/dashboard/manager');
        } else if (userRole === 'ANALYST') {
            router.push('/dashboard/analyst');
        } else {
            // Default to analyst if no role found
            router.push('/dashboard/analyst');
        }
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Redirecting to dashboard...</p>
            </div>
        </div>
    );
}

