import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
    try {
        const { username, password } = await req.json();

        let role = 'APPLICANT';
        const lowerUser = username.toLowerCase();
        const lowerPass = password?.toLowerCase() || '';

        // Validate credentials for analyst and manager
        if (lowerUser === 'analyst' && lowerPass === 'analyst') {
            role = 'ANALYST';
        } else if (lowerUser === 'manager' && lowerPass === 'manager') {
            role = 'MANAGER';
        } else if (lowerUser.includes('applicant')) {
            role = 'APPLICANT';
        }
        // Fallback: allow direct credential usage for debugging
        else if (lowerUser === process.env.MOCK_USER_ANALYST?.toLowerCase() || lowerUser === 'cpuser1') {
            role = 'ANALYST';
        } else if (lowerUser === process.env.MOCK_USER_MANAGER?.toLowerCase() || lowerUser === 'cpuser2') {
            role = 'MANAGER';
        }

        // Return error if credentials don't match
        if ((lowerUser === 'analyst' && lowerPass !== 'analyst') || 
            (lowerUser === 'manager' && lowerPass !== 'manager')) {
            return NextResponse.json({ 
                success: false, 
                message: "Invalid credentials" 
            }, { status: 401 });
        }

        const cookieStore = await cookies();

        cookieStore.set('role', role, {
            httpOnly: false,  // Allow client-side JavaScript to read this
            path: '/',
            maxAge: 60 * 60 * 24 // 1 day
        });

        cookieStore.set('username', username, { 
            httpOnly: false,
            path: '/',
            maxAge: 60 * 60 * 24
        });

        return NextResponse.json({ success: true, role });

    } catch (error) {
        return NextResponse.json({ success: false, message: "Login failed" }, { status: 500 });
    }
}
