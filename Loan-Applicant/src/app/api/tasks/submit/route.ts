import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const getAuthHeader = (user?: string, pass?: string) => {
    if (!user || !pass) return '';
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { taskId, action, data } = body;

        const cookieStore = await cookies();
        const role = cookieStore.get('role')?.value;
        let authHeader = '';

        if (role === 'ANALYST') authHeader = getAuthHeader(process.env.MOCK_USER_ANALYST, process.env.MOCK_PASS_ANALYST);
        else if (role === 'MANAGER') authHeader = getAuthHeader(process.env.MOCK_USER_MANAGER, process.env.MOCK_PASS_MANAGER);
        else return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        let outputData: any = {};
        if (role === 'ANALYST') {
            outputData = { analystReview: { decision: action, dsr: Number(data.dsr), comments: data.comments } };
        } else if (role === 'MANAGER') {
            outputData = { managerDecision: { decision: action, comments: data.comments } };
        }

        const finishUrl = `${BAW_BASE_URL}/task/${taskId}?action=finish&parts=all`;

        console.log(`Finishing task ${taskId} with action ${action}`);

        const axiosResponse = await axios.post(finishUrl, {
            params: JSON.stringify(outputData)
        }, {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json',
                'BPMCSRFToken': 'null'
            }
        });

        return NextResponse.json({ success: true, data: axiosResponse.data });

    } catch (error: any) {
        console.error("Submit Task Error:", error.message);
        if (process.env.NODE_ENV === 'development') {
            return NextResponse.json({ success: true, warning: "Mock Submit Success" });
        }
        return NextResponse.json({ message: "Failed to submit task" }, { status: 500 });
    }
}
