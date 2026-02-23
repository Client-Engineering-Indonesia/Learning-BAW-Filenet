# Lab 2 — BAW & FileNet Workflow Development

## Objective

In this lab, you will build a **complete Loan Application workflow** using IBM Business Automation Workflow (BAW) integrated with IBM FileNet Content Manager. The workflow handles the entire loan application lifecycle from submission through system risk scoring, analyst verification, and manager final approval.

By the end of this lab, you will have:

- A working BAW Process Application with FileNet integration
- Business Objects for loan data modeling
- Automated risk scoring (Debt Service Ratio calculation)
- Human task UIs for Applicant, Credit Analyst, and Manager
- Document upload/storage capability via FileNet ECM

---

## Workflow Overview

The loan application process involves **3 human roles** and **1 system role**:

1. **Applicant Submit** — The applicant fills in the loan application form and uploads required documents (KTP & Salary Slip).
2. **System Scoring** — The system automatically calculates the Debt Service Ratio (DSR) and determines eligibility. If the applicant's monthly income is below 3,000,000 IDR, the application is **auto-rejected** and the process ends here.
3. **Credit Analyst — Verify Application** — The analyst reviews the application data, uploaded documents, and risk analysis results. The analyst can **approve** or **reject** the application. If rejected, the process ends here.
4. **Manager — Final Approval** — The manager reviews the summary and makes the final decision. The manager can **approve** or **reject** the application.
5. **End** — The process concludes with a final status (Approved, Rejected by Analyst, Rejected by Manager, or Auto-Rejected).

**Business Rules:**

| Condition | Result |
|---|---|
| Monthly income < 3,000,000 IDR | **Auto-rejected** — skips analyst & manager review |
| Debt Service Ratio (DSR) > 40% | **Passed with High Risk** — proceeds to analyst review |
| DSR ≤ 40% | **Passed with Low Risk** — proceeds to analyst review |

---

## Prerequisites

- Completed **[Lab 1 — Infrastructure Access](../Lab%201%20-%20Infrastructure%20Access/01-Access-Guide.md)**
- CP4BA environment fully deployed and accessible
- Credentials from the `cp4ba-usage` ConfigMap

---

## Part 1 — Accessing CP4BA & Creating the Workflow

### Step 1 — Login to CP4BA

Open the CP4BA URL (ending with `/zen/`) and log in using the **cpadmin** credentials found in the OpenShift `cp4ba-usage` ConfigMap.

![Login to CP4BA with cpadmin credentials](../Assets/Lab-2/lab2-step-01.png)

### Step 2 — CP4BA Homepage

After logging in, you will see the CP4BA homepage. Click the **hamburger menu** (☰) in the top-left corner to open the navigation menu.

![CP4BA homepage — open the navigation menu](../Assets/Lab-2/lab2-step-02.png)

### Step 3 — Navigate to Business Automations

In the navigation menu, select **Business automations** to access the workflow development area.

![Select Business Automations from the navigation](../Assets/Lab-2/lab2-step-03.png)

### Step 4 — Create a New Workflow Automation

Click the **Create** dropdown button and select **Workflow** → **Workflow Automation** to create a new process application.

![Create a new Workflow Automation](../Assets/Lab-2/lab2-step-04.png)

### Step 5 — Name Your Workflow

Fill in the workflow details:
- **Name:** `Loans Credit` (or your preferred name)
- **Purpose:** Brief description of the loan application process

Click **Create** to proceed.

![Fill in the workflow name and purpose](../Assets/Lab-2/lab2-step-05.png)

### Step 6 — Workflow Dashboard

You are now in the **Workflow Automation Studio** — the main development interface. Here you will find several important tabs:

![Dashboard interface of Business Automation Workflow](../Assets/Lab-2/lab2-step-06.png)

| Tab | Description |
|---|---|
| **Processes** | Define Business Process Definitions (BPDs) — the main workflow diagrams |
| **User Interface** | Create and edit Coach views (UI components) for human tasks |
| **Exposed Automation Services** | Manage which services/processes are accessible externally via REST API |
| **Services** | Build Service Flows for system-level integrations (ECM, scripts, etc.) |
| **Events** | Configure event triggers and listeners for process automation |
| **Teams** | Define user groups and role assignments for swimlanes |
| **Data** | Create Business Objects (data structures) used throughout the workflow |
| **Performance** | Monitor process metrics, KPIs, and performance dashboards |
| **Files** | Manage associated files and resources within the process app |
| **Toolkit** | Add external toolkit dependencies (e.g., Content Management toolkit) |
| **Smart Folders** | Organize project artifacts using virtual folder structures |

---

## Part 2 — FileNet Connection Setup

### Step 7 — Create ECM Service Connection

Go to the **Services** tab and click the **+** (plus) button to create a new connection to FileNet.

![Navigate to Services tab and create new connection](../Assets/Lab-2/lab2-step-07.png)

### Step 8 — Configure FileNet Connection

Fill in the connection details using information from the `cp4ba-usage` ConfigMap:
- **Server Name** — from the FNCM Server entry in the ConfigMap
- **Credentials** — use the same credentials as your CP4BA login

Click **Test Connection** to verify — it should report a successful connection.

![Configure FileNet connection details and test](../Assets/Lab-2/lab2-step-08.png)

### Step 9 — Connection Details Reference

The connection details can be found in the `cp4ba-usage` ConfigMap under the **FNCM Server** section. This picture shows an example of what those details look like.

![FileNet connection details in cp4ba-usage ConfigMap](../Assets/Lab-2/lab2-step-09.png)

---

## Part 3 — ECM Authorization Services

### Step 10 — Create ECM Document Authorization Service

Click **New** to create a service that will be used to access and create documents in FileNet.

![Create new ECM Document Authorization Service](../Assets/Lab-2/lab2-step-10.png)

### Step 11 — Name the Service

Enter the service name (e.g., `ECM Document Authorization`) and click **Finish**. You will be taken to the Service Flow interface.

![Name the service and click Finish](../Assets/Lab-2/lab2-step-11.png)

### Step 12 — Service Flow Interface

This is the Service Flow designer. In the right pane, you will see all available tools including activities, gateways, scripts, and more.

![Service Flow designer interface with toolbox](../Assets/Lab-2/lab2-step-12.png)

### Step 13 — Add Script Task

From the **Activity** dropdown in the right pane, drag and drop a **Script Task** onto the canvas between the Start and End nodes.

![Drag Script Task between Start and End](../Assets/Lab-2/lab2-step-13.png)

### Step 14 — Configure Authorization Script

Click the Script Task, go to the **Script** menu, and add the following script:

```javascript
tw.local.authorized = true;
```

![Add the authorization script](../Assets/Lab-2/lab2-step-14.png)

> **Note:** This is a hardcoded value for the workshop/demo environment. By setting `authorized = true`, we ensure the Service Flow always returns a "Success" state, allowing the token to move forward without complex Role-Based Access Control (RBAC) configurations.
>
> **In Production:** This value should be determined dynamically based on the user's actual group membership or an external API validation result.

### Step 15 — Return to Workflow Settings

Click the dropdown menu in the breadcrumb navigation and select **Workflow Automation Settings** to go back to the connection setup menu.

![Navigate back via breadcrumb dropdown](../Assets/Lab-2/lab2-step-15.png)

### Step 16 — Create ECM Query Authorization Service

Create another authorization service — this time for ECM Query operations. Click **New**, name it (e.g., `ECM Query Authorization`), and click **Finish**.

![Create ECM Query Authorization Service](../Assets/Lab-2/lab2-step-16.png)

### Step 17 — Add Query Authorization Script

Just like the Document Authorization, drag a **Script Task** between Start and End, then add the following script:

```javascript
tw.local.outCmisQuery = tw.local.inCmisQuery;
```

This script passes the incoming CMIS query directly to the output, effectively authorizing all queries without modification.

![Add query authorization script](../Assets/Lab-2/lab2-step-17.png)

> **Note:** Same as Step 14 — this is hardcoded for the workshop. In production, you would add query filtering or validation logic here.

---

## Part 4 — Add Content Management Toolkit

### Step 18 — Add Toolkit Dependency

In the left pane, go to **Toolkit** and click the **+** button. Search for and add **Content Management 8.6.0.0** — this toolkit provides ECM widgets and services needed for FileNet integration.

![Add Content Management 8.6.0.0 toolkit](../Assets/Lab-2/lab2-step-18.png)

---

## Part 5 — Create Business Objects (Data Model)

### Step 19 — Create New Business Object

In the left pane, go to **Data** and click the **+** button, then select **Business Object** to create a new data structure.

![Create new Business Object from Data section](../Assets/Lab-2/lab2-step-19.png)

### Step 20 — Name the Business Object

Enter the name for the Business Object (e.g., `LoanApplication`), then click **Finish**. You will be taken to the Business Object editor.

![Name the Business Object](../Assets/Lab-2/lab2-step-20.png)

### Step 21 — Add Parameters

Click the **+** button next to **Parameters** to add a new field to the Business Object.

![Add new parameters to the Business Object](../Assets/Lab-2/lab2-step-21.png)

### Step 22 — Configure Parameter Properties

You can edit each parameter's properties:
- **Name** — the variable name (e.g., `applicantName`)
- **Variable Type** — choose from default system types or create custom types

![Edit parameter name and variable type](../Assets/Lab-2/lab2-step-22.png)

### Step 23 — Default Variable Types

BAW provides several built-in variable types that can be used for parameters:

| Type | Description |
|---|---|
| `String` | Text values |
| `Integer` | Whole numbers |
| `Decimal` | Numbers with decimal places |
| `Boolean` | True/false values |
| `Date` | Date values |
| `ANY` | Any type (flexible) |

![Default variable types available](../Assets/Lab-2/lab2-step-23.png)

### Step 24 — Create Custom Variable Type

For complex nested data, you can create a new Business Object to use as a variable type. Give it a name and click **Finish**.

![Create a new custom Business Object type](../Assets/Lab-2/lab2-step-24.png)

### Step 25 — LoanApplication & RiskAnalysisResult Parameters

Create the following Business Objects with their parameters:

**`LoanApplication` Business Object:**

| Parameter | Type | Description |
|---|---|---|
| `applicantName` | String | Full name of the loan applicant |
| `applicantIdNumber` | String | National ID (KTP) number |
| `monthlyIncome` | Decimal | Monthly income in IDR |
| `requestedAmount` | Decimal | Loan amount requested |
| `loanTenureMonth` | Integer | Loan tenure in months |
| `applicationStatus` | String | Current status of the application |
| `requestId` | String | Unique identifier for the application |
| `ecmFolderPath` | String | FileNet folder path for documents |
| `ecmFolderId` | String | FileNet folder ID |
| `riskResult` | RiskAnalysisResult | Nested risk analysis data |

**`RiskAnalysisResult` Business Object:**

| Parameter | Type | Description |
|---|---|---|
| `systemDecision` | String | System automated decision |
| `isBlacklisted` | Boolean | Whether the applicant is blacklisted |
| `debtServiceRatio` | Decimal | Calculated DSR percentage |
| `autoRejectReason` | String | Reason for auto-rejection (if any) |
| `notes` | String | Analyst/manager notes |

![LoanApplication parameters](../Assets/Lab-2/lab2-step-25.png)

---

## Part 6 — Create the Main Process (BPD)

### Step 26 — Create New Process

In the left pane, go to **Processes** and click the **+** button, then select **Process**.

![Create new Process from Processes section](../Assets/Lab-2/lab2-step-26.png)

### Step 27 — Name the Process

Enter the process name (e.g., `Loan Process`) and click **Finish**. You will be taken to the Process editor.

![Name the process and click Finish](../Assets/Lab-2/lab2-step-27.png)

### Step 28 — Process Interface & Swimlanes

The process designer shows the canvas with **swimlanes**. Drag and drop additional swimlanes from the right pane. You need **4 lanes** total:

1. **User** (Applicant) — top lane
2. **System** — for automated tasks
3. **Credit Analyst** — for analyst verification
4. **Manager** — for final approval

![Process interface with swimlanes](../Assets/Lab-2/lab2-step-28.png)

### Step 29 — Configure Lane Teams

Click on a lane to rename it and assign a **Team** — the group of users who can work on tasks in that lane. For now, create a new default team.

![Configure lane name and team assignment](../Assets/Lab-2/lab2-step-29.png)

### Step 30 — Create a Team

Name the team (e.g., `Analyst Team`) and click **Finish**.

![Create and name a new team](../Assets/Lab-2/lab2-step-30.png)

### Step 31 — Assign Users to Teams

Click the **+** button in **User Members** to add users:
- **Credit Analyst Lane:** assign `cpuser1`
- **Manager Lane:** assign `cpuser2` (repeat the same process)

![Assign cpuser1 as Credit Analyst team member](../Assets/Lab-2/lab2-step-31.png)

### Step 32 — Define Process Variables

Navigate to the **Variables** section of the process. Click **Add** in the **Input** section:
- **Variable Name:** `currentApplication`
- **Variable Type:** `LoanApplication` (the Business Object you created)

![Add input variable of type LoanApplication](../Assets/Lab-2/lab2-step-32.png)

---

## Part 7 — Build the Submit Application Task

### Step 33 — Create Submit Application Activity

Go back to the **Definition** section. Click the default inline user task. In the **General** section:
- **Activity Name:** `Submit Application`
- **Type:** User Task

![Rename and configure the Submit Application activity](../Assets/Lab-2/lab2-step-33.png)

### Step 34 — Create Client-Side Human Service

In the **Implementation** section, click **New** to create a new Client-Side Human Service (CSHS). It will use the activity name automatically. Click **Finish**.

![Create new Client-Side Human Service](../Assets/Lab-2/lab2-step-34.png)

### Step 35 — Design the Service Flow

In the right pane, drag additional **Coach** views and **Service** components between them. Rename them appropriately:
- `Submit Application` (Coach)
- `Create Folder` (Service)
- `Upload Document` (Coach)

![Design the service flow with coaches and services](../Assets/Lab-2/lab2-step-35.png)

### Step 36 — Design the Submit Application Coach

Double-click the **Submit Application** coach to open the Coach designer. It will auto-generate UI elements based on the input/output variables. **Delete** any fields that are not needed for the applicant form.

![Auto-generated Coach interface — remove unneeded fields](../Assets/Lab-2/lab2-step-36.png)

### Step 37 — Add UI Components

Drag additional components from the right pane, such as **Header** or **Text** elements, to enhance the form layout.

![Drag additional UI components like Header and Text](../Assets/Lab-2/lab2-step-37.png)

### Step 38 — Configure Labels

Click on a component and go to the **General** tab to change its display label.

![Change component label in General tab](../Assets/Lab-2/lab2-step-38.png)

### Step 39 — Configure Appearance & Behavior

In the **Configuration** section, change appearance settings (e.g., size). In the **Behavior** section, you can add placeholder text for input fields.

![Configure appearance size and input placeholder text](../Assets/Lab-2/lab2-step-39.png)

### Step 40 — Set Field Visibility

In the **Visibility** section, you can set each field to:
- **Required** — must be filled before proceeding
- **Editable** — normal input
- **Read Only** — display only

![Set field visibility: Required, Editable, Read Only](../Assets/Lab-2/lab2-step-40.png)

### Step 41 — Customize Button Color

You can also change the button styling, including colors.

![Customize button color](../Assets/Lab-2/lab2-step-41.png)

### Step 42 — Submit Application Form Preview

Here is an example of the completed Submit Application form:

![Example completed Submit Application form](../Assets/Lab-2/lab2-step-42.png)

---

## Part 8 — Create Folder Service (FileNet Integration)

### Step 43 — Add Pre-Assignment Script

Go back to the **Process** menu, click the **Submit Application** task, and go to the **Pre & Post** menu. Add a **Pre-Assignment** script.

The pre-assignment script creates a dynamic folder name using the process instance ID and the applicant's name:

```javascript
tw.local.currentApplication.requestId = tw.system.process.instanceId;
tw.local.currentApplication.ecmFolderPath =
    tw.local.currentApplication.requestId + "-" +
    tw.local.currentApplication.applicantName;
```

![Add pre-assignment script for folder creation](../Assets/Lab-2/lab2-step-43.png)

### Step 44 — Configure Create Folder Service

Go back to the **Diagram** section. Click the **Create Folder** service, go to **Implementation**, select **Call a Service**, find `ECM Create Child Folder Service` and choose it.

![Select ECM Create Child Folder Service implementation](../Assets/Lab-2/lab2-step-44.png)

### Step 45 — Add Pre/Post Assignment Scripts

Go to the **Pre & Post** section and add:

**Pre-Assignment:**
```javascript
tw.local.currentApplication.ecmFolderPath =
    tw.local.currentApplication.requestId + "-" +
    tw.local.currentApplication.applicantName;
```

**Post-Assignment:**
```javascript
tw.local.currentApplication.ecmFolderPath =
    "/LoanApplications/" + tw.local.currentApplication.ecmFolderPath;
```

This constructs the full folder path like `/LoanApplications/12345-Budi Santoso`.

![Add pre and post assignment scripts for folder path](../Assets/Lab-2/lab2-step-45.png)

### Step 46 — Open Data Mapping

Go to the **Data Mapping** section and click **Open** for both input and output mapping.

![Open input and output data mapping](../Assets/Lab-2/lab2-step-46.png)

### Step 47 — Configure Input Mapping

Set up the input mapping to pass the folder path and connection details to the ECM service.

![Configure input mapping for ECM folder creation](../Assets/Lab-2/lab2-step-47.png)

### Step 48 — Configure Output Mapping

Set the output result to store the created folder ID in `ecmFolderId`.

![Set output mapping to ecmFolderId](../Assets/Lab-2/lab2-step-48.png)

---

## Part 9 — Build the Document Upload Coach

### Step 49 — Create Grid Layout

In the **Upload Document** Coach, go to the **Grid** menu and drag a **Two Column** layout.

![Drag two-column grid layout](../Assets/Lab-2/lab2-step-49.png)

### Step 50 — Add Upload Components

From the **Content** section, drag **Text** labels and **ECM File Uploader** widgets into the grid columns.

![Add Text labels and ECM File Uploader widgets](../Assets/Lab-2/lab2-step-50.png)

### Step 51 — Configure ECM File Uploader

Click the ECM File Uploader, go to **Configuration**, choose **Content Management > Advanced**. Configure the connection details:
- Select the FileNet server connection configured earlier
- Set the target folder

Apply the same configuration to both file uploaders (one for KTP, one for Salary Slip).

![Configure ECM File Uploader connection settings](../Assets/Lab-2/lab2-step-51.png)

### Step 52 — Add Custom HTML for File Counter

Drag a **Custom HTML** component to the top of the page and add this initialization script:

```html
<script>
  window.fileCounter = 0;
  window.totalFiles = 2;
</script>
```

This initializes a counter to track how many files have been uploaded (we expect 2: KTP and Salary Slip).

![Add Custom HTML script for file counter initialization](../Assets/Lab-2/lab2-step-52.png)

### Step 53 — Add Hidden Button

Drag another **Button** onto the page and set its **Visibility** to **Hidden**. This hidden button will be triggered programmatically when all files are uploaded.

![Add a hidden button for programmatic triggering](../Assets/Lab-2/lab2-step-53.png)

### Step 54 — Configure Upload Button Script

Click the visible upload button, go to the **Events** section, scroll down and add an **On Click** script to trigger both file uploads:

```javascript
window.fileCounter = 0;
${ECM_File_Uploader1}.startUpload();
${ECM_File_Uploader2}.startUpload();
```

> **Note:** `ECM_File_Uploader1` and `ECM_File_Uploader2` refer to the **Control ID** names of each uploader widget. Make sure these match the actual Control IDs in your Coach.

![Add on-click script to trigger ECM uploads](../Assets/Lab-2/lab2-step-54.png)

### Step 55 — Configure Upload Complete Event

Click each file uploader, go to **Events**, find **On Upload Complete**, and add this script:

```javascript
window.fileCounter++;
if (window.fileCounter >= window.totalFiles) {
    ${Button2}.click();
}
```

This increments the counter on each successful upload. When all files are uploaded, it programmatically clicks the hidden button to proceed to the next step.

![Add on-upload-complete script for synchronization](../Assets/Lab-2/lab2-step-55.png)

### Step 56 — Set End State Binding

Go back to the **Diagram** and select the last connection line to the **End Event**. Set the **End State Binding** to the hidden button, so the process only moves forward when the hidden button is clicked (i.e., all files uploaded).

![Set end state binding to hidden button](../Assets/Lab-2/lab2-step-56.png)

---

## Part 10 — System Risk Scoring (Check Eligibility)

### Step 57 — Add Server Script Task

Go back to the **Loan Process** diagram. From the right pane's **Activity** dropdown, drag a **Server Script** into the **System** lane. Rename it to `Check Eligibility`.

Add the following script:

```javascript
var app = tw.local.currentApplication;
var risk = app.riskResult;

var estimatedInstallment = 0;
if (app.loanTenureMonth > 0) {
    estimatedInstallment = app.requestedAmount / app.loanTenureMonth;
}

if (app.monthlyIncome > 0) {
    risk.debtServiceRatio = (estimatedInstallment / app.monthlyIncome) * 100;
} else {
    risk.debtServiceRatio = 100;
}

if (app.monthlyIncome < 3000000) {
    risk.systemDecision = "FAIL";
    risk.autoRejectReason = "Monthly Income is below minimum threshold (3M)";
    app.applicationStatus = "AUTO-REJECTED";
} else if (risk.debtServiceRatio > 40) {
    risk.systemDecision = "Lolos dengan Resiko Tinggi";
    risk.autoRejectReason = "DSR is High (" + risk.debtServiceRatio.toFixed(2) + "%)";
    app.applicationStatus = "Resiko Tinggi";
} else {
    risk.systemDecision = "Lolos dengan Resiko Rendah";
    risk.autoRejectReason = "";
    app.applicationStatus = "VERIFICATION_PENDING";
}

log.info("Application " + app.requestId + " Scored. Result: " + risk.systemDecision);
```

**What this script does:**
1. **Calculates estimated monthly installment** = Requested Amount ÷ Loan Tenure
2. **Calculates Debt Service Ratio (DSR)** = (Estimated Installment ÷ Monthly Income) × 100
3. **Decision logic:**
   - Income < 3,000,000 → **AUTO-REJECTED** (below minimum threshold)
   - DSR > 40% → **High Risk** (passed but flagged)
   - DSR ≤ 40% → **Low Risk** (passed, pending verification)

![Add Check Eligibility server script](../Assets/Lab-2/lab2-step-57.png)

---

## Part 11 — Credit Analyst Verification Task

### Step 58 — Create Verify Application Task

Drag a **User Task** into the **Credit Analyst** lane. Rename it to `Verify Application` and create a new implementation (Client-Side Human Service).

![Create Verify Application user task](../Assets/Lab-2/lab2-step-58.png)

### Step 59 — Design Analyst Coach

Rename the Coach and configure it:
- **Delete** any fields the analyst doesn't need to see
- Set **Visibility** to **Read Only** for all fields **except Notes** — the analyst should only be able to add their review notes

![Configure Analyst Coach with read-only fields](../Assets/Lab-2/lab2-step-59.png)

### Step 60 — Add Document List

Drag a **Document List** widget to the Coach canvas. Configure it under **Content Management > Advanced**:
- **Server Name** — your FileNet server connection
- **Folder ID** — the ECM folder ID from the process variable

This allows the analyst to view the uploaded KTP and Salary Slip documents directly in FileNet.

![Add Document List and configure FileNet connection](../Assets/Lab-2/lab2-step-60.png)

### Step 61 — Add Decision Buttons

Add two buttons for the analyst's decision:
- **Approve** button
- **Reject** button

![Add Approve and Reject decision buttons](../Assets/Lab-2/lab2-step-61.png)

### Step 62 — Add Decision Scripts

Drag two **Client-Side Script** components from the right pane. Rename them and add scripts:

**Set Rejected:**
```javascript
tw.local.currentApplication.applicationStatus = "REJECTED BY ANALYST";
```

**Set Approved:**
```javascript
tw.local.currentApplication.applicationStatus = "APPROVED BY ANALYST";
```

Drag connection lines from each script and bind them to the corresponding decision buttons (Approve → Set Approved, Reject → Set Rejected).

![Add decision scripts and bind to buttons](../Assets/Lab-2/lab2-step-62.png)

---

## Part 12 — Process Flow Gateways

### Step 63 — Add First Exclusive Gateway

Drag an **Exclusive Gateway** from the right pane. Also add an **End Event** and rename it to `Rejected End Event`.

Connect:
- `Check Eligibility` → Gateway → `Verify Application` (default flow)
- Gateway → `Rejected End Event` (conditional: auto-rejected)

![Add exclusive gateway after Check Eligibility](../Assets/Lab-2/lab2-step-63.png)

### Step 64 — Configure Gateway Decision

Click the exclusive gateway and configure:
- **Default Flow:** → `Verify Application`
- **Conditional Flow** to End Event — add the script:

```javascript
tw.local.currentApplication.riskResult.systemDecision == "FAIL"
```

This routes auto-rejected applications (income < 3M) directly to the end, skipping analyst review.

![Configure gateway decision with FAIL condition](../Assets/Lab-2/lab2-step-64.png)

---

## Part 13 — Manager Final Approval Task

### Step 65 — Create Final Approval Task

Drag a **User Task** into the **Manager** lane. Rename it to `Final Approval` and create a new implementation.

![Create Final Approval user task in Manager lane](../Assets/Lab-2/lab2-step-65.png)

### Step 66 — Design Manager Coach

Configure the Coach for the manager:
- Show only **summary information** needed for final decision
- Delete unnecessary components and add what's needed

![Configure Manager Coach with summary view](../Assets/Lab-2/lab2-step-66.png)

### Step 67 — Add Manager Decision Scripts

Add two client-side scripts and bind to buttons, same pattern as the analyst:

**Set Rejected:**
```javascript
tw.local.currentApplication.applicationStatus = "REJECTED BY MANAGER";
```

**Set Approved:**
```javascript
tw.local.currentApplication.applicationStatus = "APPROVED BY MANAGER";
```

Drag connection lines and set end state bindings accordingly.

![Add Manager decision scripts with button bindings](../Assets/Lab-2/lab2-step-67.png)

### Step 68 — Add Analyst-to-Manager Gateway

Add another **Exclusive Gateway** after `Verify Application`:
- **Default Flow:** → `Final Approval`
- **Conditional Flow** to End Event — script:

```javascript
tw.local.currentApplication.applicationStatus == "REJECTED BY ANALYST"
```

This skips manager review if the analyst already rejected the application.

![Add gateway after Verify Application](../Assets/Lab-2/lab2-step-68.png)

### Step 69 — Add Final Gateway

Add a final **Exclusive Gateway** and **End Event** (`Finish End Event`) after `Final Approval`:
- Route based on manager's decision (approved → finish, rejected → rejected end)

![Add final gateway after Final Approval](../Assets/Lab-2/lab2-step-69.png)

---

## Part 14 — Testing the Workflow

### Step 70 — Run the Process

Click **Run** to start a test instance of the workflow.

![Run the workflow process for testing](../Assets/Lab-2/lab2-step-70.png)

### Step 71 — Track Progress

You can track where the current task is in the workflow and manually run each task to test the flow.

![Track current task location and run tasks](../Assets/Lab-2/lab2-step-71.png)

### Step 72 — Submit Application Form

Fill in the application form and submit. Upload the required documents (KTP and Salary Slip).

![Submit Application Form with document upload](../Assets/Lab-2/lab2-step-72.png)

### Step 73 — Process Moves Forward

After submission, the process moves to the next stage (System Scoring → Analyst Review). You can now execute the next task.

![Process moves to next task after submission](../Assets/Lab-2/lab2-step-73.png)

### Step 74 — Verify Application (Analyst)

The analyst reviews the application data, uploaded documents, risk analysis results, and adds notes before making an Approve/Reject decision.

![Analyst Verify Application form](../Assets/Lab-2/lab2-step-74.png)

### Step 75 — Process Moves to Final Approval

After the analyst approves, the process moves to the **Final Approval** task for the manager.

![Process moves to Final Approval](../Assets/Lab-2/lab2-step-75.png)

### Step 76 — Final Approval (Manager)

The manager reviews the summary and makes the final Approve/Reject decision.

![Manager Final Approval task](../Assets/Lab-2/lab2-step-76.png)

---

## What's Next?

Congratulations! You have built a complete Loan Application workflow with FileNet integration. Proceed to **[Lab 3 — External UI Configuration](../Lab%203%20-%20External%20UI%20Configuration/03-External-UI-Config.md)** to create an external web application that interacts with this workflow via REST API.
