import { NextResponse } from 'next/server';
import axios from 'axios';
import https from 'https';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const agent = new https.Agent({
    rejectUnauthorized: false
});

const getManagerAuth = () => {
    const user = process.env.MOCK_USER_MANAGER;
    const pass = process.env.MOCK_PASS_MANAGER;
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function GET() {
    try {
        const authHeader = getManagerAuth();
        
        // Fetch manager tasks: Final Approval tasks with Received status
        const searchUrl = `${BAW_BASE_URL}/search/query?condition=taskSubject|Final Approval&organization=byTask`;
        
        console.log(`[API] Fetching Manager Tasks (PUT):`, searchUrl);
        
        const response = await axios.put(searchUrl, {
            selectedAttributes: [
                "currentApplication",
                "processAppAcronym"
            ]
        }, {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json'
            },
            httpsAgent: agent
        });

        const rawTasks = response.data.data?.data || response.data.data || [];

        const formattedTasks = rawTasks
            .filter((t: any) => t.taskStatus === 'Received')
            .map((t: any) => {
                const appName = t.data?.currentApplication?.applicantName
                    ? t.data.currentApplication.applicantName
                    : t.instanceName || `Application #${t.instanceId}`;

                return {
                    tkiid: t.taskId || t.tkiid,
                    displayName: t.taskSubject || t.name || 'Final Approval',
                    status: t.taskStatus || t.status,
                    priorityName: t.taskPriority || t.priority || 'Normal',
                    dueTime: t.taskDueDate || t.dueDate,
                    assignedTo: t.owner || 'Manager',
                    piid: t.instanceId || t.piid,
                    processInstanceName: appName
                };
            });
        
        console.log(`[API] Found ${formattedTasks.length} manager tasks`);

        return NextResponse.json({ tasks: formattedTasks });

    } catch (error: any) {
        console.error("Manager Tasks Error:", error.response?.data || error.message);
        return NextResponse.json(
            { message: "Failed to fetch manager tasks" },
            { status: error.response?.status || 500 }
        );
    }
}
