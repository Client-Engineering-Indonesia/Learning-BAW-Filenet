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

/**
 * Task Detail Route
 * Fetches detailed task information including application context and documents
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    try {
        const authHeader = getAnalystAuth();
        if (!authHeader) {
            return NextResponse.json(
                { message: "Analyst credentials not configured" },
                { status: 500 }
            );
        }

        const authOptions = {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json'
            },
            httpsAgent: agent
        };

        // 1. Fetch Task Details from BAW
        const taskUrl = `${BAW_BASE_URL}/task/${id}?parts=all`;
        console.log(`[API] Fetching task detail for ${id}`);

        const taskRes = await axios.get(taskUrl, authOptions);
        const taskData = taskRes.data.data;

        // Extract application context
        const currentApplication = taskData.data?.variables?.currentApplication 
            || taskData.data?.currentApplication 
            || {};

        // Debug: Log document structure to see what BAW sends
        console.log('[API] Current Application Documents:');
        console.log('[API] documentKTP:', JSON.stringify(currentApplication.documentKTP, null, 2));
        console.log('[API] documentSlipGaji:', JSON.stringify(currentApplication.documentSlipGaji, null, 2));

        // Helper function to prepare document with base64
        const prepareDocument = (doc: any): any => {
            if (!doc) return null;
            
            // Document might already have fileContentBase64 from BAW
            const base64 = doc.fileContentBase64 || doc.base64Data;
            
            if (!base64 && doc.ecmDocumentId) {
                console.warn(`Document ${doc.fileName} has no base64 data and no alternate fetch method available`);
            }

            return {
                ecmDocumentId: doc.ecmDocumentId || '',
                fileName: doc.fileName || 'Document',
                mimeType: doc.mimeType || 'application/octet-stream',
                base64Data: base64 || null
            };
        };

        // Prepare response with Smart Routing check
        const result = {
            success: true,
            task: {
                taskId: taskRes.data.tkiid || id,
                displayName: taskRes.data.name,
                state: taskRes.data.state,
                priorityName: taskRes.data.priorityName,
                dueTime: taskRes.data.dueDate,
                data: {
                    variables: {
                        submissionChannel: currentApplication.submissionChannel || 'API',
                        currentApplication: {
                            applicantName: currentApplication.applicantName || 'N/A',
                            applicationStatus: currentApplication.applicationStatus || 'PENDING',
                            requestedAmount: currentApplication.requestedAmount || 0,
                            loanTenureMonth: currentApplication.loanTenureMonth || 0,
                            monthlyIncome: currentApplication.monthlyIncome || 0,
                            
                            // Smart Routing: Check if documents exist (digital vs legacy)
                            // Documents already contain fileContentBase64 from BAW
                            documentKTP: prepareDocument(currentApplication.documentKTP),
                            documentSlipGaji: prepareDocument(currentApplication.documentSlipGaji),
                            
                            // Risk analysis data
                            riskResult: {
                                systemDecision: currentApplication.riskResult?.systemDecision || 'PENDING',
                                isBlacklisted: currentApplication.riskResult?.isBlacklisted || false,
                                debtServiceRatio: currentApplication.riskResult?.debtServiceRatio || 0,
                                notes: currentApplication.riskResult?.notes || ''
                            }
                        }
                    }
                }
            }
        };

        return NextResponse.json(result);

    } catch (error: any) {
        console.error("Fetch Task Detail Error:", error.response?.data || error.message);
        return NextResponse.json(
            { message: "Failed to fetch task details" },
            { status: 500 }
        );
    }
}
