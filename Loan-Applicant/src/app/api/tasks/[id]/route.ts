import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const getAuthHeader = (user?: string, pass?: string) => {
    if (!user || !pass) return '';
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    try {
        const cookieStore = await cookies();
        const role = cookieStore.get('role')?.value;
        let authHeader = '';

        if (role === 'ANALYST') authHeader = getAuthHeader(process.env.MOCK_USER_ANALYST, process.env.MOCK_PASS_ANALYST);
        else if (role === 'MANAGER') authHeader = getAuthHeader(process.env.MOCK_USER_MANAGER, process.env.MOCK_PASS_MANAGER);
        else return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const taskUrl = `${BAW_BASE_URL}/task/${id}?parts=all`;
        console.log(`Fetching task detail ${id} for ${role}`);

        const axiosResponse = await axios.get(taskUrl, {
            headers: { 'Authorization': authHeader, 'Content-Type': 'application/json' }
        });

        const data = axiosResponse.data;
        const taskData = data.data;

        const appData = taskData?.data?.currentApplication || {};
        const riskResult = appData.riskResult || {};

        // Map Task Variables to Frontend Object
        const frontendTask = {
            taskId: data.tkiid,
            name: data.name,
            status: data.status,
            systemDecision: riskResult.systemDecision, // Pass system decision to top level
            appData: appData,
            documents: taskData?.data?.inputDocuments || [],
            // Analyst View Data (System Calculated)
            analystData: {
                dsr: riskResult.debtServiceRatio,
                isBlacklisted: riskResult.isBlacklisted,
                autoRejectReason: riskResult.autoRejectReason,
                systemDecision: riskResult.systemDecision
            }
        };

        return NextResponse.json({
            success: true,
            task: frontendTask,
            role: role
        });

    } catch (error: any) {
        console.error("Fetch Task Detail Error:", error.message);

        if (process.env.NODE_ENV === 'development') {
            const cookieStore = await cookies();
            const role = cookieStore.get('role')?.value;
            return NextResponse.json({
                success: true,
                role,
                task: {
                    taskId: id,
                    name: role === 'ANALYST' ? "Risk Review" : "Final Approval",
                    status: "Received",
                    appData: { applicantName: "Mock Applicant", applicantIdNumber: "31751234567890", monthlyIncome: 15000000, requestedAmount: 50000000, loanTenureMonth: 12 },
                    documents: [{ fileName: "KTP.jpg", mimeType: "image/jpeg" }, { fileName: "SalarySlip.pdf", mimeType: "application/pdf" }],
                    analystData: { dsr: 30, notes: "Looks good, safe DSR." }
                }
            });
        }

        return NextResponse.json({ message: "Failed to fetch task" }, { status: 500 });
    }
}
