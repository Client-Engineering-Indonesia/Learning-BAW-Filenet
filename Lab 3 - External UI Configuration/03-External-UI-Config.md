# Lab 3 — External UI Configuration & API Integration

## Objective

In this lab, you will extend the Loan Application workflow built in Lab 2 by:

1. **Modifying the BAW process** to support external API submissions (without FileNet UI widgets)
2. **Creating a system-side document upload loop** for programmatic file handling
3. **Testing the workflow via Postman** using the BAW REST API
4. **Deploying a Next.js web application** (`Loan-Applicant`) as an external UI for applicants, analysts, and managers

By the end of this lab, you will have a fully functional external web application that interacts with IBM BAW via REST API — enabling loan applicants to submit applications from outside the BAW Process Portal.

---

## Prerequisites

- Completed **[Lab 2 — BAW & FileNet Workflow](../Lab%202%20-%20BAW-FileNet-Workflow/02-Guide-Backend-Logic.md)**
- A working BAW Loan Application process
- Node.js (v18+) installed for the external UI
- Postman (for API testing)

---

## Part 1 — Modifying the BAW Process for API Submission

In Lab 2, the application was submitted through the BAW Process Portal UI. Now we need to add a **parallel path** for API-based submissions — when an applicant submits via the external web UI, the system needs to handle folder creation and document upload programmatically (without ECM widgets).

### Step 1 — Add New Process Variables

Go to the **Variables** tab in the Loan Process and create additional variables:

| Variable | Type | Default | List? | Purpose |
|---|---|---|---|---|
| `submissionChannel` | String | `Portal` | No | Identifies if the submission came from "Portal" or "API" |
| `loopIndex` | Integer | `0` | No | Counter for document upload loop |
| `inputDocuments` | DocUpload | — | **Yes** (check the List checkbox) | Array of documents sent via API |

![Add new process variables](../Assets/Lab-3/lab3-step-01.png)

### Step 2 — Create DocUpload Business Object

For the `inputDocuments` variable, check the **List** checkbox and create a new variable type called `DocUpload`.

![Create DocUpload with List checkbox enabled](../Assets/Lab-3/lab3-step-02.png)

### Step 3 — DocUpload Parameters

Define the following parameters in the `DocUpload` Business Object:

| Parameter | Type | Description |
|---|---|---|
| `fileName` | String | Name of the uploaded file |
| `fileMimeType` | String | MIME type (e.g., `application/pdf`) |
| `fileContentBase64` | String | Base64-encoded file content |

![DocUpload Business Object parameters](../Assets/Lab-3/lab3-step-03.png)

### Step 4 — Update LoanApplication Business Object

Go to the **LoanApplication** Business Object in the Data section and add two new parameters:

| Parameter | Type | Description |
|---|---|---|
| `documentKTP` | DocUpload | KTP document data |
| `documentSlipGaji` | DocUpload | Salary slip document data |

![Add documentKTP and documentSlipGaji to LoanApplication](../Assets/Lab-3/lab3-step-04.png)

### Step 5 — Add API Submission Path

Go back to the process definition. Drag and drop an **Exclusive Gateway** between **Start** and **Submit Application**. Also drag two **System Tasks** and a **Server Script** for the API path. Rename them as shown in the picture.

This creates a fork: Portal submissions go through the original Coach-based flow, while API submissions go through the system-side automated flow.

![Add exclusive gateway and API submission path](../Assets/Lab-3/lab3-step-05.png)

### Step 6 — Configure Gateway Decision

Click the gateway and set up the decision:
- **Default Flow:** → `Submit Application` (Portal path)
- **Conditional Flow** — script:

```javascript
tw.local.submissionChannel == "API"
```

When the process starts with `submissionChannel = "API"`, it bypasses the Portal UI and goes to the system-side flow.

![Configure gateway with API channel check](../Assets/Lab-3/lab3-step-06.png)

### Step 7 — Configure Create Folder (System Task)

Click the **Create Folder** system task and go to **Pre & Post**:

**Pre-Assignment:**
```javascript
tw.local.currentApplication.requestId = tw.system.process.instanceId;
tw.local.currentApplication.ecmFolderPath =
    tw.local.currentApplication.requestId + "-" +
    tw.local.currentApplication.applicantName;
tw.local.currentApplication.riskResult = new tw.object.RiskAnalysisResult();
```

**Post-Assignment:**
```javascript
tw.local.currentApplication.ecmFolderPath =
    "/LoanApplications/" + tw.local.currentApplication.ecmFolderPath;
```

![Configure Create Folder pre and post assignment scripts](../Assets/Lab-3/lab3-step-07.png)

### Step 8 — Set Implementation for Create Folder

Go to the **General** menu and select the implementation as **ECM Create Folder Service**. Then click input and output mapping.

![Set ECM Create Folder Service implementation](../Assets/Lab-3/lab3-step-08.png)

### Step 9 — Setup Input Mapping

Configure the input mapping to pass the folder path to the ECM service.

![Setup input mapping for Create Folder](../Assets/Lab-3/lab3-step-09.png)

### Step 10 — Setup Output Mapping

Configure the output mapping to capture the created folder ID.

![Setup output mapping for Create Folder](../Assets/Lab-3/lab3-step-10.png)

### Step 11 — Configure System Upload Document Loop

Click the **System Upload Document** task, then click the **Loop** dropdown menu and configure it to iterate over the `inputDocuments` list.

![Configure loop for document upload](../Assets/Lab-3/lab3-step-11.png)

### Step 12 — Create UploadDocument Service

For the implementation, click **New** and create a new service named `UploadDocument`.

![Create new UploadDocument service](../Assets/Lab-3/lab3-step-12.png)

### Step 13 — Design Upload Service Flow

Drag a **Script Task** and a **Content Integration** component onto the canvas between Start and End.

![Add Script Task and Content Integration to service flow](../Assets/Lab-3/lab3-step-13.png)

### Step 14 — Add Service Variables

Go to the **Variables** menu and add all required variables. For `ECMContentStream`, click **Show All Business Objects**, search for and select `ECMContentStream`.

![Add ECMContentStream variable to service](../Assets/Lab-3/lab3-step-14.png)

### Step 15 — Configure Script Task

Click the Script Task and add the following script to prepare the document stream:

```javascript
tw.local.tempStream = new tw.object.ECMContentStream();
tw.local.tempStream.fileName = tw.local.fileName;

if (tw.local.fileMimeType != null && tw.local.fileMimeType != "") {
    tw.local.tempStream.mimeType = tw.local.fileMimeType;
} else {
    tw.local.tempStream.mimeType = "application/pdf";
}

if (tw.local.fileContentBase64 != null) {
    tw.local.tempStream.contentLength = tw.local.fileContentBase64.length;
    tw.local.tempStream.content = tw.local.fileContentBase64;
}
```

This script creates an `ECMContentStream` object from the Base64-encoded file data received via API, preparing it for upload to FileNet.

![Configure script task for document stream preparation](../Assets/Lab-3/lab3-step-15.png)

### Step 16 — Configure Content Integration

Click the **Content Integration** component, go to **Implementation**:
- **Server:** `CONTENT_REPO` (your FileNet server)
- **Operation:** `Create Document`

![Configure Content Integration with CONTENT_REPO server](../Assets/Lab-3/lab3-step-16.png)

### Step 17 — Data Mapping for Content Integration

Configure input and output mapping for the Content Integration step based on the picture.

![Configure Content Integration data mapping](../Assets/Lab-3/lab3-step-17.png)

### Step 18 — Post-Assignment Script for Loop Counter

Go back to the process menu, click **System Upload Document**, go to **Pre & Post**, and add a **Post-Assignment** script:

```javascript
tw.local.loopIndex = tw.local.loopIndex + 1;
```

This increments the loop counter after each document upload.

![Add loop counter increment script](../Assets/Lab-3/lab3-step-18.png)

### Step 19 — Map Documents to Application Variables

Add a **Script Task** after the upload loop to assign the uploaded documents to the application:

```javascript
if (tw.local.inputDocuments != null && tw.local.inputDocuments.listLength > 0) {
    tw.local.currentApplication.documentKTP = tw.local.inputDocuments[0];

    if (tw.local.inputDocuments.listLength >= 2) {
        tw.local.currentApplication.documentSlipGaji = tw.local.inputDocuments[1];
    }
}
```

This maps the first document as KTP and the second as Salary Slip.

![Map uploaded documents to application variables](../Assets/Lab-3/lab3-step-19.png)

---

## Part 2 — Testing with Postman (BAW REST API)

### Step 20 — Access the REST API Tester

Before using Postman, you can explore the BAW REST API using the built-in tester:

**URL:** `https://cpd-cp4ba.apps.<your-cluster>.am1.techzone.ibm.com/bas/bpmrest-ui`

Login with **cpadmin** credentials. This interface shows all available API endpoints.

![Login to BAW REST API Tester](../Assets/Lab-3/lab3-step-20.png)

### Step 21 — Expose the Process

Before the process can be started via API, you must **expose** it. Go to the process settings and ensure it's exposed for external access. This is required to get the BPD ID needed for API calls.

![Expose the process for external API access](../Assets/Lab-3/lab3-step-21.png)

### Step 22 — Import Postman Collection

Import the Postman collection file into Postman for testing. The collection file is located at:

📁 **[Assets/Files/BAW-Loan-Workflow-Direct.postman_collection.json](../Assets/Files/BAW-Loan-Workflow-Direct.postman_collection.json)**

![Import Postman collection](../Assets/Lab-3/lab3-step-22.png)

#### Postman Collection Overview

The collection contains the complete API workflow:

| # | Endpoint | User | Purpose |
|---|---|---|---|
| **0.1** | `GET /exposed/process` | cpadmin | Get BPD ID and Process App ID |
| **1.1** | `POST /process?action=start` | cpuser | Submit a new loan application |
| **2.1** | `GET /process/{piid}?parts=all` | cpuser | Check application status |
| **3.1** | `PUT /search/query` | cpuser1 | Get analyst task list |
| **3.2** | `GET /task/{taskId}?parts=all` | cpuser1 | Get analyst task detail |
| **3.3** | `POST /task/{taskId}` (setData) | cpuser1 | Update application status (approve/reject) |
| **3.4** | `PUT /task/{taskId}?action=complete` | cpuser1 | Complete analyst task |
| **4.1** | `PUT /search/query` | cpuser2 | Get manager task list |
| **4.2** | `GET /task/{taskId}?parts=all` | cpuser2 | Get manager task detail |
| **4.3** | `POST /task/{taskId}` (setData) | cpuser2 | Update final decision |
| **4.4** | `PUT /task/{taskId}?action=complete` | cpuser2 | Complete manager task |
| **5.1** | `GET /process/{piid}?parts=all` | cpuser | Check final application status |

#### Credentials Reference

| User | Role | Username | Password |
|---|---|---|---|
| Admin | System Admin | `cpadmin` | *(from ConfigMap)* |
| Applicant | Loan Applicant | `cpuser` | *(from ConfigMap)* |
| Analyst | Credit Analyst | `cpuser1` | *(from ConfigMap)* |
| Manager | Final Approver | `cpuser2` | *(from ConfigMap)* |

---

## Part 3 — External UI Web Application (Loan-Applicant)

The `Loan-Applicant` folder contains a **Next.js 16** web application that provides a modern external UI for the loan workflow.

### Step 23 — Application Overview

The web application provides separate interfaces for each role:

![Loan Application homepage](../Assets/Lab-3/lab3-step-23.png)

---

### How to Run the External UI

#### 1. Navigate to the project directory

```bash
cd Loan-Applicant
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Configure environment variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your CP4BA environment details:

```env
# Credentials
MOCK_USER_APPLICANT="cpuser"
MOCK_PASS_APPLICANT="<password-from-configmap>"

MOCK_USER_ANALYST="cpuser1"
MOCK_PASS_ANALYST="<password-from-configmap>"

MOCK_USER_MANAGER="cpuser2"
MOCK_PASS_MANAGER="<password-from-configmap>"

# BAW Configuration
NEXT_PUBLIC_BAW_BASE_URL="https://cpd-cp4ba.apps.<your-cluster>.am1.techzone.ibm.com/bas/rest/bpm/wle/v1"
NEXT_PUBLIC_BPD_ID="<your-bpd-id>"
NEXT_PUBLIC_PROCESS_APP_ID="<your-process-app-id>"
```

> **How to get BPD ID and Process App ID:** Use the Postman collection step `0.1 Get Exposed Processes` or the BAW REST API Tester to retrieve these values.

#### 4. Start the development server

```bash
npm run dev
```

#### 5. Open the application

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

### Application Pages

| Page | URL | Description |
|---|---|---|
| **Home** | `/` | Landing page with links to apply or check status |
| **Apply** | `/apply` | Loan application form for applicants |
| **Check Status** | `/status` | Check application status by Process Instance ID |
| **Staff Login** | `/login` | Login page for analysts and managers |
| **Analyst Dashboard** | `/dashboard/analyst` | View and process assigned tasks |
| **Manager Dashboard** | `/dashboard/manager` | View and approve/reject applications |

---

### Application Screenshots

**Loan Application Form:**

![Loan application form page](../Assets/Lab-3/lab3-step-24.png)

**Application Submitted — Receive Application ID:**

![Application submitted with ID](../Assets/Lab-3/lab3-step-25.png)

**Check Application Status:**

![Check status page](../Assets/Lab-3/lab3-step-26.png)

**Staff Login Page:**

![Staff login page](../Assets/Lab-3/lab3-step-27.png)

**Analyst Task List:**

![Analyst task list](../Assets/Lab-3/lab3-step-28.png)

**Analyst Task Detail:**

![Analyst task detail and review](../Assets/Lab-3/lab3-step-29.png)

**Manager Task List:**

![Manager task list](../Assets/Lab-3/lab3-step-30.png)

**Manager Task Detail:**

![Manager task detail and final decision](../Assets/Lab-3/lab3-step-31.png)

---

### BAW Process Portal Comparison

The same workflow can also be run from the BAW Process Portal (internal UI):

**Running from BAW Process Portal:**

![User runs workflow from BAW Process Portal](../Assets/Lab-3/lab3-step-32.png)

**BAW Portal — Submit Application UI:**

![BAW Portal application UI](../Assets/Lab-3/lab3-step-33.png)

**BAW Portal — Document Upload:**

![BAW Portal document upload](../Assets/Lab-3/lab3-step-34.png)

**BAW Portal — Analyst Task:**

![BAW Portal analyst task view](../Assets/Lab-3/lab3-step-35.png)

**BAW Portal — Analyst Review:**

![BAW Portal analyst review](../Assets/Lab-3/lab3-step-36.png)

**BAW Portal — Manager Task:**

![BAW Portal manager task view](../Assets/Lab-3/lab3-step-37.png)

**BAW Portal — Manager Decision:**

![BAW Portal manager decision](../Assets/Lab-3/lab3-step-38.png)

---

## What's Next?

Proceed to **[Lab 4 — Troubleshooting & Known Issues](../Lab%204%20-%20Troubleshooting%20Log/04-Known-Issues.md)** for common issues and solutions encountered during BAW + FileNet development.
