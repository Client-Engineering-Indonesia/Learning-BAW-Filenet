# Lab 1 — Infrastructure Access & Environment Setup

## Objective

In this lab, you will learn how to **reserve and access** an IBM Cloud Pak for Business Automation (CP4BA) environment on IBM TechZone. This environment includes IBM Business Automation Workflow (BAW) and IBM FileNet Content Manager, which are the core platforms used throughout all subsequent labs.

By the end of this lab, you will have:

- A fully deployed CP4BA OpenShift environment
- Access credentials for all services
- Familiarity with the key URLs and dashboards

---

## Prerequisites

- An IBM TechZone account ([techzone.ibm.com](https://techzone.ibm.com))
- A web browser (Chrome or Firefox recommended)

---

## Estimated Time

| Phase | Duration |
|---|---|
| Reservation | ~2 hours |
| Deployment | ~5 hours |
| Demos Deployment | ~2 hours |
| **Total** | **~9 hours** |

> **Note:** Plan ahead. Reserve your environment well in advance of when you need it.

---

## Step 1 — Reserve the CP4BA Environment

Navigate to the IBM TechZone reservation page and reserve a CP4BA environment that includes FileNet.

**Reservation Link:** [Reserve CP4BA Environment](https://techzone.ibm.com/my/reservations/create/68db9ae8460eeef5dc407937)

![Reserve the CP4BA environment from TechZone](../Assets/Lab-1/lab1-step-01.png)

---

## Step 2 — Start the OpenShift Environment

Once your reservation is confirmed, open the reserved environment in TechZone and start the OpenShift cluster.

![Open reserved environment and start the OpenShift cluster](../Assets/Lab-1/lab1-step-02.png)

---

## Step 3 — Retrieve OpenShift Credentials

Scroll down within the reservation details page to find the **credentials** for logging into the OpenShift console.

![Scroll down to see the OpenShift login credentials](../Assets/Lab-1/lab1-step-03.png)

---

## Step 4 — Login to OpenShift

Use the credentials obtained in Step 3 to log into the OpenShift web console.

![Login to OpenShift using the provided credentials](../Assets/Lab-1/lab1-step-04.png)

---

## Step 5 — Navigate to ConfigMaps

In the OpenShift console, open the left sidebar, expand the **Workloads** dropdown menu, and select **ConfigMaps**.

![Navigate to Workloads > ConfigMaps in OpenShift](../Assets/Lab-1/lab1-step-05.png)

---

## Step 6 — Find the `cp4ba-usage` ConfigMap

1. Switch to the **cloud-pak-deployer** project (namespace) using the project selector at the top.
2. In the search bar, type `cp4ba-usage` to filter the ConfigMaps.
3. Click on the **cp4ba-usage** ConfigMap to open it.

![Find cp4ba-usage ConfigMap in cloud-pak-deployer project](../Assets/Lab-1/lab1-step-06.png)

---

## Step 7 — Extract URLs & Credentials

Scroll down in the `cp4ba-usage` ConfigMap to find all the **URLs and credentials** that will be used throughout the labs.

![View all URLs and credentials in the cp4ba-usage ConfigMap](../Assets/Lab-1/lab1-step-07.png)

---

## Key URLs Reference

> **Important:** The base URL (`cpd-cp4ba.apps.XXXXXXXX.am1.techzone.ibm.com`) will be **different for every reserved environment**. Replace it with the URL from your own `cp4ba-usage` ConfigMap.

| Service | URL | Purpose |
|---|---|---|
| **CP4BA Platform** | `https://cpd-cp4ba.apps.<your-cluster>.am1.techzone.ibm.com/zen/` | Main CP4BA dashboard for accessing all automation services |
| **IBM Content Navigator (ICN)** | `https://cpd-cp4ba.apps.<your-cluster>.am1.techzone.ibm.com/icn/navigator/?desktop=ICN` | Web-based interface for managing documents stored in FileNet |
| **IBM ACCE (Content Services)** | `https://cpd-cp4ba.apps.<your-cluster>.am1.techzone.ibm.com/cpe/acce/` | Administration Console for Content Engine — manage object stores, document classes, and properties |
| **Process Portal** | Available from the CP4BA dashboard | Portal for end-users to interact with BAW tasks and processes |
| **REST API Tester** | `https://cpd-cp4ba.apps.<your-cluster>.am1.techzone.ibm.com/bas/bpmrest-ui` | Built-in BAW REST API explorer for testing process and task APIs |

---

## Additional Resources

| Resource | Link |
|---|---|
| Deployer Process Information | [TechZone Collection — CP4BA Demos](https://techzone.ibm.com/collection/apollo-business-automation/journey-cp4ba-demos) |
| FileNet Information | [TechZone — FileNet Collection](https://techzone.ibm.com/collection/67b35eb3cbd2be7df984a4ac) |
| CP4BA Post-Installation Reference | [Cloud Pak Deployer — CP4BA Reference](https://ibm.github.io/cloud-pak-deployer/30-reference/configuration/cp4ba/#post-installation-steps-) |
| CP4BA Labs (GitHub) | [IBM/cp4ba-labs](https://github.com/IBM/cp4ba-labs) |
| BAW + FileNet Integration Guide | [Community Blog — Integrating BAW with FNCM](https://community.ibm.com/community/user/blogs/roger-bacalzo1/2022/11/18/integrating-cp4ba-baw-with-on-prem-fncm-on-traditi) |
| All CP4BA Documentation | [IBM Documentation — BAW 25.0.x](https://www.ibm.com/docs/en/baw/25.0.x) |

---

## What's Next?

Once your environment is fully deployed and you have all your URLs and credentials, proceed to **[Lab 2 — BAW & FileNet Workflow Development](../Lab%202%20-%20BAW-FileNet-Workflow/02-Guide-Backend-Logic.md)** where you will build the complete Loan Application workflow.
