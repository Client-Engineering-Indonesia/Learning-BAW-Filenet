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
 * Launch Task Route
 * Proxies the task launch request to BAW with proper authentication
 * This prevents CSRF filtering issues when opening task directly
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

        // Fetch the task launch URL from BAW
        const clientSettingsUrl = `${BAW_BASE_URL}/task/${id}/clientSettings/IBM_WLE_Coach?relativeURL=false`;
        console.log(`[API] Fetching launch URL for task ${id}`);

        const response = await axios.get(clientSettingsUrl, authOptions);
        const launchUrl = response.data?.data?.url;

        if (!launchUrl) {
            return NextResponse.json(
                { message: "Failed to get launch URL from BAW" },
                { status: 500 }
            );
        }

        console.log(`[API] Launch URL: ${launchUrl}`);

        // Return HTML that will open the URL in a new window with authentication
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Launching Task...</title>
                <style>
                    body {
                        font-family: system-ui, -apple-system, sans-serif;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        height: 100vh;
                        margin: 0;
                        background: #f3f4f6;
                    }
                    .container {
                        text-align: center;
                        padding: 2rem;
                        background: white;
                        border-radius: 0.5rem;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                    }
                    .spinner {
                        border: 3px solid #e5e7eb;
                        border-top-color: #3b82f6;
                        border-radius: 50%;
                        width: 40px;
                        height: 40px;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 1rem;
                    }
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                    a {
                        color: #3b82f6;
                        text-decoration: none;
                    }
                    a:hover {
                        text-decoration: underline;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="spinner"></div>
                    <h2>Launching IBM Process Portal...</h2>
                    <p>If the window doesn't open automatically, <a href="${launchUrl}" target="_blank">click here</a>.</p>
                    <p style="font-size: 0.875rem; color: #6b7280; margin-top: 1rem;">
                        You may be prompted to login with your BAW credentials.
                    </p>
                </div>
                <script>
                    // Open BAW Portal in a completely new window context
                    const width = 1400;
                    const height = 900;
                    const left = (screen.width - width) / 2;
                    const top = (screen.height - height) / 2;
                    
                    // Features for a standalone window (not a tab)
                    const features = [
                        'width=' + width,
                        'height=' + height,
                        'left=' + left,
                        'top=' + top,
                        'toolbar=yes',
                        'location=yes',
                        'directories=yes',
                        'status=yes',
                        'menubar=yes',
                        'scrollbars=yes',
                        'resizable=yes',
                        'copyhistory=no'
                    ].join(',');
                    
                    // Open as new window (providing unique name creates separate window context)
                    const bawWindow = window.open('${launchUrl}', 'BAW_Portal_' + Date.now(), features);
                    
                    if (bawWindow) {
                        bawWindow.focus();
                    } else {
                        // Popup blocked
                        alert('Please allow popups for this site to open BAW Portal');
                    }
                    
                    // Close this launcher window
                    setTimeout(() => {
                        window.close();
                    }, 1000);
                </script>
            </body>
            </html>
        `;

        return new NextResponse(html, {
            headers: {
                'Content-Type': 'text/html',
            },
        });

    } catch (error: any) {
        console.error("Launch Task Error:", error.response?.data || error.message);
        return NextResponse.json(
            { message: "Failed to launch task" },
            { status: 500 }
        );
    }
}
