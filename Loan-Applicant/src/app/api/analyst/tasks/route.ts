import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import https from 'https';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const agent = new https.Agent({
    rejectUnauthorized: false
});

const getAnalystAuth = () => {
    const user = process.env.MOCK_USER_ANALYST;
    const pass = process.env.MOCK_PASS_ANALYST;
    if (!user || !pass) return '';
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function GET(req: NextRequest) {
    try {
        const authHeader = getAnalystAuth();
        if (!authHeader) {
            return NextResponse.json({ message: "Analyst credentials not configured" }, { status: 500 });
        }

        const searchUrl = `${BAW_BASE_URL}/search/query?condition=taskSubject|Verify Application&organization=byTask`;

        console.log(`[API] Fetching Analyst Tasks (PUT): ${searchUrl}`);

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
                    taskId: t.taskId || t.tkiid,
                    name: t.taskSubject || t.name,
                    desc: appName,
                    instanceId: t.instanceId || t.piid,
                    status: t.taskStatus || t.status,
                    priority: t.taskPriority || t.priority,
                    dueDate: t.taskDueDate || t.dueDate,
                    isOverdue: (t.taskDueDate || t.dueDate) ? new Date(t.taskDueDate || t.dueDate) < new Date() : false
                };
            });

        formattedTasks.sort((a: any, b: any) => {
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        });

        return NextResponse.json({ success: true, tasks: formattedTasks });

    } catch (error: any) {
        console.error("Fetch Analyst Tasks Error:", error.response?.data || error.message);
        return NextResponse.json({ message: "Failed to fetch analyst tasks" }, { status: 500 });
    }
}
