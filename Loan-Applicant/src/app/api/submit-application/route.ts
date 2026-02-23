import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Constants for BAW connection
const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;
const BPD_ID = process.env.NEXT_PUBLIC_BPD_ID;
const PROCESS_APP_ID = process.env.NEXT_PUBLIC_PROCESS_APP_ID;

// Helper to encode creds
const getAuthHeader = (user?: string, pass?: string) => {
    if (!user || !pass) return '';
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            name,
            idNumber,
            income,
            amount,
            tenure,
            files
        } = body;

        if (!name || !idNumber || !amount) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }

        const bawPayload = {
            currentApplication: {
                applicantName: name,
                applicantIdNumber: idNumber,
                monthlyIncome: Number(income),
                requestedAmount: Number(amount),
                loanTenureMonth: Number(tenure)
            },
            submissionChannel: "API",
            inputDocuments: files?.map((f: any) => ({
                fileName: f.fileName,
                fileContentBase64: f.fileContentBase64?.includes(',')
                    ? f.fileContentBase64.split(',')[1]
                    : f.fileContentBase64,
                mimeType: f.mimeType || "application/pdf"
            })) || []
        };

        // Debug Log
        const debugPayload = JSON.parse(JSON.stringify(bawPayload));
        if (debugPayload.inputDocuments) {
            debugPayload.inputDocuments = debugPayload.inputDocuments.map((d: any) => ({
                ...d,
                fileContentBase64: d.fileContentBase64 ? `[BASE64_DATA_${d.fileContentBase64.length}_CHARS]` : null
            }));
        }
        console.log("Sending Form Payload to BAW:", JSON.stringify(debugPayload, null, 2));

        const startProcessUrl = `${BAW_BASE_URL}/process?action=start`;

        const authHeader = getAuthHeader(process.env.MOCK_USER_APPLICANT, process.env.MOCK_PASS_APPLICANT);

        if (!authHeader) {
            return NextResponse.json({ message: "Server configuration error" }, { status: 500 });
        }

        // CHANGE: Use URLSearchParams for x-www-form-urlencoded
        const params = new URLSearchParams();
        if (BPD_ID) params.append('bpdId', BPD_ID);
        if (PROCESS_APP_ID) params.append('processAppId', PROCESS_APP_ID);
        params.append('params', JSON.stringify(bawPayload));

        const axiosResponse = await axios.post(
            startProcessUrl,
            params.toString(), // Send as form encoded string
            {
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'BPMCSRFToken': 'null'
                }
            }
        );

        const responseData = axiosResponse.data;
        console.log("BAW Response Success:", responseData?.data?.piid);

        return NextResponse.json({
            success: true,
            data: responseData,
            applicationId: responseData?.data?.piid || "Received"
        });

    } catch (error: any) {
        console.error("Submission Error Details:", error.response?.data || error.message);

        if (process.env.NODE_ENV === 'development') {
            return NextResponse.json({
                success: true,
                warning: "Mock response - API call failed",
                applicationId: "MOCK-" + Math.floor(Math.random() * 1000)
            });
        }

        return NextResponse.json(
            { message: "Failed to submit application", error: error.message },
            { status: 500 }
        );
    }
}
