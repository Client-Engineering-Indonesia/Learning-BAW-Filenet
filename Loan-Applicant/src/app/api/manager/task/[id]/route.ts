import { NextRequest, NextResponse } from 'next/server';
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

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    try {
        const authHeader = getManagerAuth();
        const taskUrl = `${BAW_BASE_URL}/task/${id}?parts=all`;
        
        console.log(`[API] Fetching Manager Task Detail:`, taskUrl);
        
        const response = await axios.get(taskUrl, {
            headers: {
                'Authorization': authHeader,
                'Accept': 'application/json'
            },
            httpsAgent: agent
        });

        const taskData = response.data.data;
        const variables = taskData.data?.variables || {};
        
        // Extract application data
        const currentApplication = variables.currentApplication || {};
        
        console.log(`[API] Manager Task ${id} fetched successfully`);

        return NextResponse.json({
            taskId: taskData.tkiid,
            displayName: taskData.displayName,
            state: taskData.state,
            priorityName: taskData.priorityName,
            dueTime: taskData.dueTime,
            currentApplication,
            data: taskData.data
        });

    } catch (error: any) {
        console.error(`Manager Task Detail Error:`, error.response?.data || error.message);
        return NextResponse.json(
            { message: "Failed to fetch manager task detail" },
            { status: error.response?.status || 500 }
        );
    }
}
