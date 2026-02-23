import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const getAuthHeader = (user?: string, pass?: string) => {
    if (!user || !pass) return '';
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function GET(req: NextRequest) {
    try {
        const cookieStore = await cookies();
        const role = cookieStore.get('role')?.value;

        let authHeader = '';

        if (role === 'ANALYST') {
            authHeader = getAuthHeader(process.env.MOCK_USER_ANALYST, process.env.MOCK_PASS_ANALYST);
        } else if (role === 'MANAGER') {
            authHeader = getAuthHeader(process.env.MOCK_USER_MANAGER, process.env.MOCK_PASS_MANAGER);
        } else {
            return NextResponse.json({ message: "Unauthorized:" }, { status: 401 });
        }

        let tasks = [];
        const authOptions = {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json'
            }
        };

        if (role === 'ANALYST') {
            // User requested explicit PUT on search/query with these conditions
            // Note: When using PUT for search/query, query params usually work, or body. 
            // We will append params to URL as requested.
            const searchUrl = `${BAW_BASE_URL}/search/query?condition=taskStatus|Received&condition=taskSubject|Verify Application&organization=byTask`;
            console.log(`[API] Fetching Analyst tasks (PUT): ${searchUrl}`);

            // BAW Search via PUT typically requires selectedAttributes to return business data
            const queryPayload = {
                selectedAttributes: [
                    "currentApplication" // Request the complex variable
                ]
            };

            // We append the conditions to the URL as before, but send the payload for attributes
            const response = await axios.put(searchUrl, queryPayload, authOptions);
            const rawTasks = response.data.data?.data || response.data.data || [];

            tasks = rawTasks.map((t: any) => ({
                taskId: t.tkiid,
                name: t.name, // "Verify Application"
                instanceId: t.piid,
                status: t.status,
                priority: t.priority,
                assignedTo: t.assignedTo,
                dueDate: t.dueDate,
                applicantName: t.data?.currentApplication?.applicantName || "Applicant"
            }));

        } else if (role === 'MANAGER') {
            // Keep existing logic for Manager
            const tasksUrl = `${BAW_BASE_URL}/task?status=Received&interaction=Claimable&parts=all`;
            console.log(`Fetching tasks for ${role} from: ${tasksUrl}`);
            const response = await axios.get(tasksUrl, authOptions);
            const rawTasks = response.data.data || [];
            tasks = rawTasks.map((t: any) => ({
                taskId: t.tkiid,
                name: t.name,
                instanceId: t.piid,
                status: t.status,
                priority: t.priority,
                assignedTo: t.assignedTo,
                dueDate: t.dueDate,
                applicantName: t.data?.currentApplication?.applicantName || `App #${t.piid}`
            }));
        }

        return NextResponse.json({ success: true, role, tasks });

    } catch (error: any) {
        console.error("Fetch Tasks Error:", error.response?.data || error.message);

        // Fallback for Development (Mock Data)
        if (process.env.NODE_ENV === 'development') {
            const cookieStore = await cookies();
            const role = cookieStore.get('role')?.value || 'UNKNOWN';

            // ONLY return mock if real call failed.
            return NextResponse.json({
                success: true,
                role,
                warning: "Mock response - API call failed",
                tasks: [{
                    taskId: "101",
                    name: role === 'ANALYST' ? "Verify Application" : "Final Approval",
                    instanceId: "2055.101",
                    status: "Received",
                    priority: "High",
                    dueDate: new Date().toISOString(),
                    applicantName: "John Doe (Mock Fallback)"
                }]
            });
        }
        return NextResponse.json({ message: "Failed to fetch tasks" }, { status: 500 });
    }
}
