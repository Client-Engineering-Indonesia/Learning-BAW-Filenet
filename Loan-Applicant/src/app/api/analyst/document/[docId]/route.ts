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
 * Document Proxy Route
 * Streams binary document content from BAW ECM to browser
 * Avoids CORS/Auth issues by proxying through Next.js backend
 */
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ docId: string }> }
) {
    const { docId } = await params;

    try {
        const authHeader = getAnalystAuth();
        if (!authHeader) {
            return NextResponse.json(
                { message: "Analyst credentials not configured" },
                { status: 500 }
            );
        }

        // BAW ECM Download Endpoint
        const downloadUrl = `${BAW_BASE_URL}/ecm/content/download?documentId=${docId}&serverName=IBM_BPM_ManagedStore`;

        console.log(`[API] Downloading document: ${docId}`);

        // Fetch the binary content
        const response = await axios.get(downloadUrl, {
            headers: {
                'Authorization': authHeader
            },
            httpsAgent: agent,
            responseType: 'arraybuffer'
        });

        // Extract filename from Content-Disposition header if available
        const contentDisposition = response.headers['content-disposition'];
        let fileName = `document-${docId}`;
        if (contentDisposition) {
            const match = contentDisposition.match(/filename="?([^"]+)"?/);
            if (match) fileName = match[1];
        }

        // Determine MIME type
        const contentType = response.headers['content-type'] || 'application/octet-stream';

        // Return the binary data with appropriate headers
        return new NextResponse(response.data, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${fileName}"`,
                'Cache-Control': 'no-store'
            }
        });

    } catch (error: any) {
        console.error("Document Download Failed:", error.response?.data || error.message);
        return NextResponse.json(
            { message: "Failed to download document" },
            { status: 500 }
        );
    }
}
