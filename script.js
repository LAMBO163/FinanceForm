let step = 0, highestStep = 0;

const $ = id => document.getElementById(id);
const steps = document.querySelectorAll(".step");
const tabs = document.querySelectorAll(".tab");
const fields = ["fullName", "email", "mobile", "empType", "income", "orgName", "loanAmount", "tenure", "purpose"];

//  Restore submitted receipt or saved draft on load
window.onload = () => {
  if (sessionStorage.getItem("submitted") === "true") {
    return showReceipt(sessionStorage.getItem("refId"), JSON.parse(sessionStorage.getItem("finalData")));
  }
  const saved = JSON.parse(sessionStorage.getItem("formDraft"));
  if (saved) {
    fields.forEach(id => $(id).value = saved[id] || "");
    step = saved.step;
    highestStep = saved.highestStep;
  }
  checkStudent();
  showStep(step);
};

//  Auto-save draft on any input
$("loanForm").addEventListener("input", saveData);

function saveData() {
  const data = { step, highestStep };
  fields.forEach(id => data[id] = $(id).value);
  sessionStorage.setItem("formDraft", JSON.stringify(data));
}

//  Step navigation & progress bar
function showStep(n) {
  step = n;
  if (n > highestStep) highestStep = n;

  steps.forEach((s, i) => s.classList.toggle("active", i === n));
  tabs.forEach((t, i) => {
    t.className = "tab" + (i === n ? " active" : i <= highestStep ? " done" : "");
    t.disabled = i > highestStep;
  });

  if (n === 2) {
    const inc = Number($("income").value);
    $("limitHint").textContent = inc > 0
      ? "Max eligible loan (20x income): ₹" + Math.min(2000000, inc * 20).toLocaleString("en-IN")
      : "Enter between ₹50,000 and ₹20,00,000";
  }
  if (n === 3) showReview();

  saveData();
  const first = steps[n].querySelector("input, select");
  if (first) first.focus();
}

function nextStep() { if (validateStep(step)) showStep(step + 1); }
function prevStep() { showStep(step - 1); }
function jumpTo(n) {
  if (n < step || (n <= highestStep && validateStep(step))) showStep(n);
}

//  Student rule: income is optional for students
function checkStudent() {
  $("incomeLabel").textContent =
    $("empType").value === "Student" ? "Monthly Income (₹) (Optional)" : "Monthly Income (₹) *";
}

// 5. Step-by-step validation
function setError(id, msg) {
  $("err-" + id).textContent = msg;
  $(id).classList.toggle("bad", msg !== "");
  return msg === "";
}

function validateStep(n) {
  let ok = true;

  if (n === 0) {
    ok = setError("fullName", $("fullName").value.trim() === "" ? "Name is required" : "") && ok;
    ok = setError("email", !$("email").value.includes("@") ? "Enter a valid email" : "") && ok;
    const mob = $("mobile").value.trim();
    ok = setError("mobile", mob.length !== 10 || isNaN(mob) ? "Enter 10-digit mobile" : "") && ok;
  }

  if (n === 1) {
    const emp = $("empType").value, inc = $("income").value.trim();
    ok = setError("empType", emp === "" ? "Select employment type" : "") && ok;
    ok = setError("income", emp !== "Student" && (!inc || Number(inc) <= 0) ? "Income is required" : "") && ok;
    ok = setError("orgName", $("orgName").value.trim() === "" ? "Enter employer or college" : "") && ok;
  }

  if (n === 2) {
    const amt = Number($("loanAmount").value), ten = Number($("tenure").value);
    const inc = Number($("income").value), emp = $("empType").value;

    if (!amt || amt < 50000 || amt > 2000000) {
      ok = setError("loanAmount", "Amount must be ₹50,000 - ₹20,00,000") && ok;
    } else if ((emp !== "Student" || inc > 0) && amt > inc * 20) {
      ok = setError("loanAmount", "Cannot exceed 20x income (₹" + (inc * 20).toLocaleString("en-IN") + ")") && ok;
    } else {
      setError("loanAmount", "");
    }

    ok = setError("tenure", !ten || ten < 6 || ten > 60 ? "Tenure must be 6 - 60 months" : "") && ok;
    ok = setError("purpose", $("purpose").value === "" ? "Select loan purpose" : "") && ok;
  }

  return ok;
}

//  Review & Receipt rendering
function card(title, idx, rows) {
  const edit = idx >= 0 ? `<button type="button" class="edit-btn" onclick="showStep(${idx})">Edit</button>` : "";
  const head = title ? `<div class="card-head"><span>${title}</span>${edit}</div>` : "";
  const body = rows.map(([k, v]) => `<div class="row"><span>${k}:</span><strong>${v}</strong></div>`).join("");
  return `<div class="card-item">${head}${body}</div>`;
}

function showReview() {
  const v = JSON.parse(sessionStorage.getItem("formDraft"));
  const inc = v.income ? "₹" + Number(v.income).toLocaleString("en-IN") : "Optional (Student)";
  $("reviewArea").innerHTML =
    card("1. Personal Details", 0, [["Name", v.fullName], ["Email", v.email], ["Mobile", v.mobile]]) +
    card("2. Employment Details", 1, [["Type", v.empType], ["Income", inc], ["Organization", v.orgName]]) +
    card("3. Loan Requirement", 2, [["Amount", "₹" + Number(v.loanAmount).toLocaleString("en-IN")], ["Tenure", v.tenure + " months"], ["Purpose", v.purpose]]);
}

//  Final submit
$("loanForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!validateStep(0) || !validateStep(1) || !validateStep(2)) return;

  const ref = "PF-" + Date.now();
  const data = JSON.parse(sessionStorage.getItem("formDraft"));
  sessionStorage.removeItem("formDraft");
  sessionStorage.setItem("submitted", "true");
  sessionStorage.setItem("refId", ref);
  sessionStorage.setItem("finalData", JSON.stringify(data));
  showReceipt(ref, data);
});

function showReceipt(ref, d) {
  $("loanForm").classList.add("hidden");
  $("stepsBar").classList.add("hidden");
  $("receipt").classList.remove("hidden");
  $("refId").textContent = ref;
  $("finalDetails").innerHTML = card("", -1, [
    ["Applicant", d.fullName],
    ["Mobile", d.mobile],
    ["Employment", `${d.empType} (${d.orgName})`],
    ["Loan", `₹${Number(d.loanAmount).toLocaleString("en-IN")} (${d.tenure} mos)`]
  ]);
}
