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

/**
 * Manager Task Finish Route (Approve/Reject)
 * Flow: 
 * 1. Fetch current task data (all variables)
 * 2. Update data using setData API (merge updates)
 * 3. Complete task using complete API
 * 
 * Expected Request Body:
 * {
 *   "decision": "APPROVE" | "REJECT",
 *   "notes": "Manager review comments"
 * }
 */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await req.json();
    const { decision, notes = '' } = body;

    if (!decision || !['APPROVE', 'REJECT'].includes(decision)) {
        return NextResponse.json(
            { message: "Invalid decision. Must be APPROVE or REJECT" },
            { status: 400 }
        );
    }

    try {
        const authHeader = getManagerAuth();
        const authOptions = {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json'
            },
            httpsAgent: agent
        };

        // Step 1: Fetch current task data to get all variables
        const taskUrl = `${BAW_BASE_URL}/task/${id}?parts=all`;
        console.log(`[API] Fetching current task data for ${id}`);
        const taskRes = await axios.get(taskUrl, authOptions);
        const taskData = taskRes.data.data;

        // Extract current application data
        const currentApplication = taskData.data?.variables?.currentApplication 
            || taskData.data?.currentApplication 
            || {};

        console.log(`[API] Current application data:`, JSON.stringify(currentApplication, null, 2));

        // Step 2: Prepare merged data for setData
        const applicationStatus = decision === 'APPROVE' 
            ? 'APPROVED_BY_MANAGER' 
            : 'REJECTED_BY_MANAGER';

        const systemDecision = decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';

        // Build complete updated application with ALL fields
        const updatedApplication = {
            // Preserve all existing fields from current application
            requestId: currentApplication.requestId || null,
            applicantName: currentApplication.applicantName || null,
            applicantIdNumber: currentApplication.applicantIdNumber || null,
            monthlyIncome: currentApplication.monthlyIncome || null,
            requestedAmount: currentApplication.requestedAmount || null,
            loanTenureMonth: currentApplication.loanTenureMonth || null,
            ecmFolderId: currentApplication.ecmFolderId || null,
            ecmFolderPath: currentApplication.ecmFolderPath || null,
            documentKTP: currentApplication.documentKTP || null,
            documentSlipGaji: currentApplication.documentSlipGaji || null,
            // Update application status
            applicationStatus: applicationStatus,
            // Preserve and update risk result with all its fields
            riskResult: {
                debtServiceRatio: currentApplication.riskResult?.debtServiceRatio || null,
                isBlacklisted: currentApplication.riskResult?.isBlacklisted || null,
                autoRejectReason: currentApplication.riskResult?.autoRejectReason || null,
                // Update system decision and notes
                systemDecision: systemDecision,
                notes: notes || ''
            },
            // Add metadata if exists
            ...(currentApplication['@metadata'] && { '@metadata': currentApplication['@metadata'] })
        };

        console.log(`[API] Updated application:`, JSON.stringify(updatedApplication, null, 2));
        console.log(`[API] Decision: ${decision}, Status: ${applicationStatus}, Notes: ${notes}`);

        // Step 3: Call setData API to update task variables
        // Use POST with X-Method-Override: PUT for long JSON params
        const setDataUrl = `${BAW_BASE_URL}/task/${id}`;
        console.log(`[API] Calling setData for task ${id}`);
        
        // Create form-encoded parameters
        const setDataParams = new URLSearchParams();
        setDataParams.append('action', 'setData');
        setDataParams.append('params', JSON.stringify({
            currentApplication: updatedApplication
        }));
        
        console.log(`[API] setData params length:`, setDataParams.toString().length);

        const setDataOptions = {
            method: 'POST',
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-Method-Override': 'PUT'
            },
            httpsAgent: agent
        };

        try {
            const setDataRes = await axios.post(setDataUrl, setDataParams.toString(), setDataOptions);
            console.log(`[API] setData response status:`, setDataRes.status);
            console.log(`[API] Task ${id} data updated successfully`);
        } catch (setDataError: any) {
            console.error(`[API] setData failed:`, {
                status: setDataError.response?.status,
                data: setDataError.response?.data,
                message: setDataError.message
            });
        }

        // Step 4: Call complete API to mark task as complete
        const completeUrl = `${BAW_BASE_URL}/task/${id}?action=complete&parts=all`;
        console.log(`[API] Calling complete for task ${id}`);
        
        const completeOptions = {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json'
            },
            httpsAgent: agent
        };

        const completeRes = await axios.put(completeUrl, {}, completeOptions);
        console.log(`[API] complete response status:`, completeRes.status);
        console.log(`[API] Task ${id} completed successfully`);

        return NextResponse.json({
            success: true,
            message: `Task ${decision === 'APPROVE' ? 'approved' : 'rejected'} successfully`,
            taskId: id,
            decision
        });

    } catch (error: any) {
        console.error("Task Action Error:", {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            message: error.message
        });
        
        const errorMessage = error.response?.data?.errorMessage 
            || error.response?.data?.message 
            || error.message 
            || "Failed to complete task action";
            
        return NextResponse.json(
            { 
                message: errorMessage,
                details: error.response?.data
            },
            { status: error.response?.status || 500 }
        );
    }
}
