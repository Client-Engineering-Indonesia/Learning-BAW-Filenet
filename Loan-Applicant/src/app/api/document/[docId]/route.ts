import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BAW_BASE_URL = process.env.NEXT_PUBLIC_BAW_BASE_URL;

const getAnalystAuth = () => {
    const user = process.env.MOCK_USER_ANALYST;
    const pass = process.env.MOCK_PASS_ANALYST;
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    return `Basic ${token}`;
};

export async function GET(req: NextRequest, { params }: { params: Promise<{ docId: string }> }) {
    const { docId } = await params;

    try {
        const authHeader = getAnalystAuth();
        const downloadUrl = `${BAW_BASE_URL}/ecm/content/download?documentId=${docId}`;

        console.log(`[API] Proxying document download: ${docId}`);

        const response = await axios.get(downloadUrl, {
            headers: { 'Authorization': authHeader },
            responseType: 'arraybuffer' // Critical for binary data
        });

        const contentType = response.headers['content-type'] || 'application/octet-stream';

        // Return the buffer as a proper Next.js response
        return new NextResponse(response.data, {
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `inline; filename="document_${docId}"`
            }
        });

    } catch (error: any) {
        console.error("Document Proxy Error:", error.message);
        return NextResponse.json({ message: "Failed to load document" }, { status: 500 });
    }
}
