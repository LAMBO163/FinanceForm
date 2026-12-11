# PrathamFinance – Multi-Step Loan Pre-Application Form

> *"Kyuki Hum Kagaz Se Zyada Neeyat Dekhte Hai."*

A responsive, client-side **4-step loan pre-application web application** built using semantic **HTML5**, **CSS3**, and **Vanilla JavaScript**. Designed with a single-form architecture, real-time step validation, conditional eligibility rules, and automatic `sessionStorage` draft persistence.

---

## Key Features

* **Single-Form 4-Step Architecture:** Uses one unified `<form>` divided into four semantic `<fieldset>` sections (*Personal Details*, *Employment Details*, *Loan Requirement*, and *Review & Submit*).
* **Interactive Progress Navigation:** Visual step tabs (`1. Personal` to `4. Review`) with `active`, `done`, and `disabled` states allowing users to jump back to completed steps or click **Edit** links directly from the Review summary.
* **Client-Side Validation & Business Rules:**
  * Validates required fields, email format, and 10-digit mobile numbers before advancing steps.
  * **Conditional Student Rule:** Automatically marks Monthly Income as optional when `Student` is selected as the employment type.
  * **20× Income Cap:** Dynamically calculates and enforces the maximum eligible loan limit (`20 × monthly income`, capped between ₹50,000 and ₹20,00,000).
* **Session Auto-Save & Refresh Persistence:** Saves form inputs and active step state into `sessionStorage` on every `input` event so refreshing the page restores user progress seamlessly.
* **Timestamp Receipt & Resubmission Lock:** Clears temporary draft data upon submission, generates a unique timestamp reference number (`PF-<timestamp>`), displays a read-only summary receipt, and blocks duplicate submissions on page reload or browser Back navigation.
* **Keyboard & Mobile Accessibility:** Automatically shifts `.focus()` to the first field of each newly opened step and adapts cleanly to mobile screens using CSS Flexbox and media queries.

---

## Project Structure

```text
PrathamFinance/
├── index.html      # Semantic HTML5 multi-step form & receipt layout
├── style.css       # Clean, responsive styling & step state indicators
├── script.js       # Step navigation, validation, JSON & sessionStorage logic
└── README.md       # Project documentation & analytical answers
```

---

## How to Run Locally

1. Clone or download this repository to your computer:
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   ```
2. Open the project folder and double-click `index.html` to launch it in any modern web browser (Chrome, Edge, Firefox, or Safari).

---

## Analytical Questions & Design Rationale

### 1. Difference between `localStorage` and `sessionStorage`, and why `sessionStorage` fits better here
* **`localStorage`** stores data permanently with no expiration date across browser restarts and multiple tabs until explicitly cleared by code or the user.
* **`sessionStorage`** stores data only for the duration of the active browser tab and automatically clears all stored data as soon as the tab or window is closed.
* **Why `sessionStorage` fits better:** A loan pre-application involves personal and financial details (name, contact info, income, and loan amount). Using `sessionStorage` protects the user against accidental page refreshes during form entry while ensuring their private information is automatically wiped once they finish and close the tab—preventing data exposure on shared or public computers.

### 2. Why sensitive data (full card numbers or government ID numbers) must never be stored in web storage
* Both `localStorage` and `sessionStorage` save data as **unencrypted plain text** directly inside the browser.
* Any JavaScript running on the page—including malicious scripts injected via **Cross-Site Scripting (XSS)** attacks or compromised third-party browser extensions—can immediately read everything inside web storage using `sessionStorage.getItem()` or `localStorage.getItem()`.
* Storing full payment card numbers or national identity numbers (such as Aadhaar/PAN/SSN) in web storage exposes users to identity theft and financial fraud, and violates security and data-privacy compliance standards.

### 3. How validation messages are handled when a user jumps back to an earlier step
* When a user navigates backward (using the **Back** button, top progress tabs, or **Edit** links on the Review page), `showStep(n)` switches to that step **without immediately firing new validation errors**, allowing the user to view and edit their previously entered values smoothly without jarring red warnings.
* Any existing error highlights remain attached to the exact fields that triggered them so the user can see what needs fixing, and full step validation (`validateStep(step)`) runs again as soon as they click **Next** or attempt to jump forward—ensuring all dependent rules (such as recalculating the `20× income` loan cap if they lowered their income on Step 2) are re-verified before final submission.