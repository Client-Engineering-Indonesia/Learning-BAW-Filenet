'use client';

import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      {/* Navigation */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-secondary/20 p-2 rounded-lg backdrop-blur-sm">
            <svg className="w-6 h-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">LoanApp</span>
        </div>
        <div>
          <Link
            href="/login"
            className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Staff Login
          </Link>
        </div>
      </nav>

      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-br from-blue-600/10 to-transparent blur-3xl" />
        <div className="absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-gradient-to-bl from-secondary/10 to-transparent blur-3xl" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center">

        <div className="bg-secondary/10 text-secondary px-4 py-1.5 rounded-full text-sm font-medium mb-8 inline-block animate-fade-in-up">
          Fast Approval
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-8 max-w-4xl leading-tight">
          Secure Financing for <br />
          <span className="text-secondary bg-clip-text text-transparent bg-gradient-to-r from-secondary to-blue-400">
            Your Future
          </span>
        </h1>

        <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Apply for a loan in minutes with our streamlined digital process. Track your application status in real-time.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link
            href="/apply"
            className="flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/90 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all transform hover:scale-105 shadow-lg hover:shadow-secondary/25 w-full sm:w-auto"
          >
            Apply Now <ArrowRightIcon className="w-5 h-5" />
          </Link>
          <Link
            href="/status"
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-full text-lg font-semibold text-muted-foreground hover:text-foreground transition-colors w-full sm:w-auto border border-transparent hover:border-border hover:bg-muted/50"
          >
            Check Status <ArrowRightIcon className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        </div>
      </div>
    </main>
  );
}
