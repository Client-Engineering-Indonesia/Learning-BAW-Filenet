# Lab 4 — Troubleshooting & Known Issues

## Overview

This document catalogs **common issues** encountered during BAW + FileNet development and their solutions. Use this as a reference when you encounter problems in Labs 1–3.

---

## Issue 1 — ECM Integration Connectivity

### Symptom

Users cannot upload or view documents via the BAW interface (Document List / Document Explorer widgets), even though the credentials appear correct.

### Root Cause

The Enterprise Content Management (ECM) server configuration is **missing or not properly bound** in the Process App Settings. Without an explicit server definition, the UI widgets cannot establish a connection to the content repository.

### Solution

1. Navigate to **Process App Settings** → **Servers**
2. Ensure that the specific **FileNet/ECM server** is added and its checkbox is **checked**
3. Verify the connection details match those from the `cp4ba-usage` ConfigMap

> **Key Takeaway:** Even if you've configured the ECM connection in a Service Flow, the Coach UI widgets (like Document List, ECM File Uploader) require the server to be explicitly registered in the Process App settings.

---

## Issue 2 — "Variable is Null" Runtime Errors

### Symptom

The process fails with a runtime error when attempting to assign values to a complex variable (Business Object), such as:

```
tw.local.currentApplication.applicationStatus = "New";
// ERROR: Cannot set property of null
```

### Root Cause

In IBM BAW, **complex variables (Business Objects) are `null` by default**. They are NOT automatically instantiated when the process starts.

### Solution

You must perform **Pre-Assignment** or **Object Initialization** before using the variable. Add a Script Task at the beginning of the flow:

```javascript
tw.local.currentApplication = new tw.object.LoanApplication();
tw.local.currentApplication.riskResult = new tw.object.RiskAnalysisResult();
```

This ensures the object exists in memory before you try to set its properties.

> **Best Practice:** Always initialize complex Business Objects in a pre-assignment script or at the start of your process flow. This applies to nested objects too (e.g., `riskResult` inside `LoanApplication`).

---

## Issue 3 — Manual Mapping Overhead in Service Creation

### Symptom

Creating a Human Service (CSHS) directly from the library requires extensive manual setup — defining Input/Output variables, designing the Coach layout from scratch, and manually connecting data bindings.

### Root Cause

When you create a service from the **Library** (standalone), BAW has no context about which process variables should be used, so nothing is auto-generated.

### Solution

**Always create the Service from the Process Diagram (BPD)** via the **Implementation** wizard:

1. Click the User Task activity in the process diagram
2. Go to **Implementation** → Click **New**
3. BAW will automatically:
   - Map process variables to the service's Input/Output
   - Auto-generate a Coach (UI) layout based on those variables

> **Time Saved:** This can save 30–60 minutes of manual configuration per human task, especially when dealing with complex Business Objects with many fields.

---

## Issue 4 — ECM Uploader Requires Explicit Trigger

### Symptom

Users select a file in the Coach View, but the file **never appears in FileNet/ECM**, and the process continues with empty document variables.

### Root Cause

The ECM File Uploader widget **does not automatically upload** the file upon selection. It only **stages** the file in the browser's memory — waiting for an explicit upload command.

### Solution

You must explicitly trigger the upload via script. Two approaches:

**Option A — Button Trigger:**
Bind a button's `onClick` event to start the upload:

```javascript
${ECM_File_Uploader1}.startUpload();
```

**Option B — Auto-Upload on File Select:**
Add this script to the `On File Selected` event of the uploader widget:

```javascript
${ECM_File_Uploader1}.startUpload();
```

> **Important:** The `ECM_File_Uploader1` name must match the **Control ID** of the widget as defined in the Coach designer.

---

## Issue 5 — Race Condition on Multiple File Uploads

### Symptom

When uploading multiple documents (e.g., KTP and Salary Slip), the process moves to the next step **before both files are fully uploaded**, resulting in missing data or "FileNotFound" errors downstream.

### Root Cause

File uploads are **asynchronous**. If you have two uploaders, they run independently. Clicking "Next" immediately after starting the uploads can break the flow because the second file might still be uploading.

### Solution

Implement a **Synchronization Gate** (Counter Logic):

**1. Initialize Counter (Custom HTML on page load):**
```html
<script>
  window.fileCounter = 0;
  window.totalFiles = 2;
</script>
```

**2. Start Uploads (on button click):**
```javascript
window.fileCounter = 0;
${ECM_File_Uploader1}.startUpload();
${ECM_File_Uploader2}.startUpload();
```

**3. Track Completion (on each uploader's `On Upload Complete` event):**
```javascript
window.fileCounter++;
if (window.fileCounter >= window.totalFiles) {
    ${HiddenButton}.click(); // Trigger boundary event
}
```

**4. Hidden Button as Gate:**
- Add a hidden button to the Coach
- Set the end state binding to this hidden button
- The process only moves forward when **all** files are uploaded

> **Architecture Pattern:** This is essentially a "barrier" or "join" pattern for asynchronous operations in a user interface context.

---

## Issue 6 — BPD ID Required for API Access

### Symptom

Cannot start a process via REST API because the **BPD ID** and **Process App ID** are unknown or the process is not accessible.

### Root Cause

By default, BAW processes are **not exposed** for external API access. You must explicitly expose them.

### Solution

1. **Expose the process:**
   - Go to your Process App → **Exposed Automation Services**
   - Add the process to the exposed items list

2. **Get the BPD ID:**
   - Use Postman or the REST API Tester
   - Call: `GET /rest/bpm/wle/v1/exposed/process`
   - Find your process in the response and note the `itemID` (BPD ID) and `processAppID`

3. **Start a process via API:**
   ```
   POST /rest/bpm/wle/v1/process?action=start
   Body: bpdId={bpd_id}&processAppId={process_app_id}&params={...}
   ```

---

## Quick Reference — Common Script Patterns

### Initialize a Business Object
```javascript
tw.local.currentApplication = new tw.object.LoanApplication();
tw.local.currentApplication.riskResult = new tw.object.RiskAnalysisResult();
```

### Set Application Status
```javascript
tw.local.currentApplication.applicationStatus = "APPROVED BY ANALYST";
```

### Gateway Condition (Exclusive Gateway)
```javascript
tw.local.currentApplication.riskResult.systemDecision == "FAIL"
tw.local.currentApplication.applicationStatus == "REJECTED BY ANALYST"
tw.local.submissionChannel == "API"
```

### Generate Folder Path
```javascript
// Pre-assignment
tw.local.currentApplication.requestId = tw.system.process.instanceId;
tw.local.currentApplication.ecmFolderPath =
    tw.local.currentApplication.requestId + "-" +
    tw.local.currentApplication.applicantName;

// Post-assignment
tw.local.currentApplication.ecmFolderPath =
    "/LoanApplications/" + tw.local.currentApplication.ecmFolderPath;
```

---

## What's Next?

If you've completed all four labs, you now have:
- ✅ A deployed CP4BA environment with FileNet
- ✅ A complete Loan Application workflow with risk scoring
- ✅ An external Next.js web application connected via REST API
- ✅ Knowledge of common pitfalls and how to solve them

Return to the **[Main README](../README.md)** for the full project overview.
