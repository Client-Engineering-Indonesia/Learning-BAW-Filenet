import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const getAuthHeader = (user?: string, pass?: string) => {
    if (!user || !pass) return '';
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ message: "Missing Application ID" }, { status: 400 });
        }

        const authHeader = getAuthHeader(process.env.MOCK_USER_APPLICANT, process.env.MOCK_PASS_APPLICANT);

        // Request 'parts=all' to get variables and tasks
        const processUrl = `${BAW_BASE_URL}/process/${id}?parts=all`;
        console.log("Checking status for:", id);

        const axiosResponse = await axios.get(processUrl, {
            headers: { 'Authorization': authHeader, 'Content-Type': 'application/json' }
        });

        const data = axiosResponse.data?.data;

        if (!data) {
            return NextResponse.json({ message: "Application not found" }, { status: 404 });
        }

        // --- LOGIC FOR USER FRIENDLY STATUS ---
        let friendlyStatus = "In Progress";
        let friendlDescription = "Your application is currently being processed.";
        let stepName = "Processing";

        const internalState = data.state; // STATE_RUNNING, STATE_FINISHED, etc.
        const activeTask = data.tasks?.find((t: any) => t.status === "Received" || t.status === "New");
        const appVars = data.variables?.currentApplication || {};
        const businessStatus = appVars.applicationStatus || "";

        // 1. Check if Process is Active based on open tasks
        if (activeTask) {
            stepName = activeTask.displayName;

            if (stepName === "Verify Application") {
                friendlyStatus = "Under Review";
                friendlDescription = "Your application is currently being reviewed by our Credit Analyst team.";
            } else if (stepName === "Final Approval") {
                friendlyStatus = "Final Review";
                friendlDescription = "Your application has passed initial checks and is awaiting final approval from the Branch Manager.";
            } else if (stepName === "Submit Application") {
                friendlyStatus = "Submission Pending";
                friendlDescription = "We are awaiting your application submission.";
            }
        }
        // 2. Check Business Status variables (overrides task status if specific outcome reached)
        else if (internalState === "STATE_FINISHED" || internalState === "STATE_TERMINATED") {
            stepName = "Completed";
            
            // Check all possible status values
            if (businessStatus === "APPROVED_BY_MANAGER" || businessStatus === "LOAN_DISBURSED") {
                friendlyStatus = "Approved & Disbursed";
                friendlDescription = "Congratulations! Your loan has been approved and the funds have been disbursed.";
            } else if (businessStatus === "APPROVED_BY_ANALYST") {
                friendlyStatus = "Awaiting Final Approval";
                friendlDescription = "Your application has been approved by our analyst and is awaiting manager's final approval.";
            } else if (businessStatus === "REJECTED_BY_MANAGER") {
                friendlyStatus = "Application Rejected";
                friendlDescription = "We regret to inform you that your application was not approved by the manager.";
            } else if (businessStatus === "REJECTED_BY_ANALYST") {
                friendlyStatus = "Application Rejected";
                friendlDescription = "We regret to inform you that your application was not approved by our analyst.";
            } else if (["AUTO-REJECTED", "FAIL", "REJECTED"].includes(businessStatus)) {
                friendlyStatus = "Application Rejected";
                friendlDescription = "We regret to inform you that your application was not approved based on our credit standards.";
            } else if (businessStatus === "Resiko Tinggi" || businessStatus.includes("Resiko")) {
                friendlyStatus = "Application Rejected";
                friendlDescription = "Your application was rejected due to high risk assessment.";
            } else {
                friendlyStatus = "Completed";
                friendlDescription = "Your application process has finished.";
            }
        }

        // Handle "Resiko Tinggi" active case (System flagged it, sitting with Analyst)
        if (businessStatus === "Resiko Tinggi" && activeTask?.displayName === "Verify Application") {
            // It is still under review, but high risk. We show "Under Review" to user, don't scare them yet.
            friendlyStatus = "Under Detailed Review";
            friendlDescription = "Your application is undergoing a detailed review by our Credit Analyst team.";
        }

        // Handle Auto-Rejection early exit (if task is closed but vars say rejected)
        if (businessStatus === "AUTO-REJECTED" || businessStatus === "FAIL") {
            friendlyStatus = "Application Rejected";
            friendlDescription = "Your application did not meet our automatic eligibility criteria (e.g. Minimum Income).";
            stepName = "Closed";
        }

        return NextResponse.json({
            success: true,
            data: {
                id: id,
                status: friendlyStatus,
                currentStep: stepName, // Internal name kept for reference, or can be hidden
                description: friendlDescription,
                lastUpdate: data.lastModificationTime,
                // Debug info (optional, remove in prod)
                _internal: { state: internalState, task: activeTask?.displayName, bizStatus: businessStatus }
            }
        });

    } catch (error: any) {
        console.error("Status Check Error:", error.response?.data || error.message);
        // Mock Fallback
        if (process.env.NODE_ENV === 'development') {
            // Logic to test the UI even if API fails
            return NextResponse.json({
                success: true,
                data: {
                    id: "MOCK-192",
                    status: "Under Review",
                    currentStep: "Credit Analyst",
                    description: "Your application is currently being reviewed by our Credit Analyst team.",
                    lastUpdate: new Date().toISOString()
                }
            });
        }
        return NextResponse.json({ message: "Failed to fetch status", error: error.message }, { status: 500 });
    }
}
