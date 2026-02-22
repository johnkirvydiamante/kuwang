let currentUser = null;
const STORAGE_KEY = "ipt_demo_v1";

window.db = {
    accounts: [],
    departments: [],
    employees: [],
    requests: []
};

/* =======================
   STORAGE
======================= */
function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(window.db));
}

function loadFromStorage() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        window.db = JSON.parse(data);
    } else {
        window.db.accounts.push({
            first: "Admin",
            last: "User",
            email: "admin@example.com",
            password: "Password123!",
            role: "admin",
            verified: true
        });

        window.db.departments = [
            { name: "Engineering", description: "Software team" },
            { name: "HR", description: "Human Resources" }
        ];
        saveToStorage();
    }
}

/* =======================
   ROUTING
======================= */
function navigateTo(hash) {
    window.location.hash = hash;
}

function handleRouting() {
    const hash = window.location.hash || "#/";
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));

    const pageId = hash.replace("#/", "") || "home";
    const page = document.getElementById(pageId + "-page");

    if (!currentUser && ["profile", "requests", "employees", "departments", "accounts"].includes(pageId)) {
        navigateTo("#/login");
        return;
    }

    if (page) {
        page.classList.add("active");

        if (pageId === "profile") renderProfile();
        if (pageId === "departments") renderDepartmentsTable();
        if (pageId === "employees") renderEmployeesTable();
        if (pageId === "verify-email") renderVerifyEmail();
    }
}

/* =======================
   AUTH STATE
======================= */
function setAuthState(isAuth, user = null) {
    document.body.classList.toggle("authenticated", isAuth);
    document.body.classList.toggle("not-authenticated", !isAuth);
    document.body.classList.remove("is-admin");

    currentUser = user;

    if (user) {
        document.getElementById("userDropdown").textContent =
            user.role === "admin" ? "Admin" : user.first;

        if (user.role === "admin") {
            document.body.classList.add("is-admin");
        }
    }
}

/* =======================
   PROFILE
======================= */
function renderProfile() {
    const profile = document.getElementById("profileInfo");
    if (!currentUser) return;

    profile.innerHTML = `
        <div class="card shadow-sm" style="max-width:700px">
            <div class="card-body p-4">
                <h5 class="fw-bold">${currentUser.first} ${currentUser.last}</h5>
                <p><strong>Email:</strong> ${currentUser.email}</p>
                <p><strong>Role:</strong> ${currentUser.role}</p>
                <button class="btn btn-outline-primary">Edit Profile</button>
            </div>
        </div>
    `;
}

/* =======================
   REGISTER
======================= */
document.getElementById("registerForm").addEventListener("submit", e => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll("input");
    const email = inputs[2].value;

    if (window.db.accounts.find(a => a.email === email)) {
        alert("Email already exists");
        return;
    }

    window.db.accounts.push({
        first: inputs[0].value,
        last: inputs[1].value,
        email,
        password: inputs[3].value,
        role: "user",
        verified: false
    });

    saveToStorage();
    localStorage.setItem("unverified_email", email);
    navigateTo("#/verify-email");
});

/* =======================
   VERIFY EMAIL
======================= */
function renderVerifyEmail() {
    const email = localStorage.getItem("unverified_email");
    if (!email) return;

    document.getElementById("verifyEmailText").textContent = email;
    document.getElementById("verifyAlert").classList.remove("d-none");
    document.getElementById("verifiedSuccess").classList.add("d-none");
}

document.getElementById("verifyBtn").addEventListener("click", () => {
    const email = localStorage.getItem("unverified_email");
    if (!email) return;

    const user = window.db.accounts.find(a => a.email === email);
    if (!user) return;

    user.verified = true;
    saveToStorage();

    // Remove stored unverified email
    localStorage.removeItem("unverified_email");

    // Go to login page
    navigateTo("#/login");

    // Show popup message
    alert("Email verified! You may now log in.");
});
/* =======================
   LOGIN
======================= */
document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll("input");

    const user = window.db.accounts.find(
        a =>
            a.email === inputs[0].value &&
            a.password === inputs[1].value &&
            a.verified
    );

    if (!user) {
        alert("Invalid login or email not verified");
        return;
    }

    setAuthState(true, user);
    navigateTo("#/profile");
});

/* =======================
   LOGOUT
======================= */
document.getElementById("logoutBtn").addEventListener("click", e => {
    e.preventDefault();
    setAuthState(false);
    navigateTo("#/login");
});

/* =======================
   EMPLOYEES (ADMIN)
======================= */
const employeesTableBody = document.getElementById("employeesTableBody");
const employeeFormCard = document.getElementById("employeeFormCard");
const employeeForm = document.getElementById("employeeForm");

document.getElementById("addEmployeeBtn").addEventListener("click", () => {
    employeeForm.reset();
    populateDepartmentDropdown();
    employeeFormCard.classList.remove("d-none");
});

document.getElementById("cancelEmployeeBtn").addEventListener("click", () => {
    employeeFormCard.classList.add("d-none");
});

function populateDepartmentDropdown() {
    const dept = document.getElementById("empDept");
    dept.innerHTML = window.db.departments
        .map(d => `<option>${d.name}</option>`)
        .join("");
}

employeeForm.addEventListener("submit", e => {
    e.preventDefault();

    const email = document.getElementById("empEmail").value;
    const user = window.db.accounts.find(a => a.email === email);
    if (!user) {
        alert("User email not found");
        return;
    }

    window.db.employees.push({
        id: empId.value,
        name: `${user.first} ${user.last}`,
        position: empPosition.value,
        department: empDept.value,
        hireDate: empHireDate.value
    });

    saveToStorage();
    renderEmployeesTable();
    employeeFormCard.classList.add("d-none");
});

function renderEmployeesTable() {
    if (window.db.employees.length === 0) {
        employeesTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center bg-light">No employees.</td>
            </tr>
        `;
        return;
    }

    employeesTableBody.innerHTML = window.db.employees
        .map(
            (e, i) => `
        <tr>
            <td>${e.id}</td>
            <td>${e.name}</td>
            <td>${e.position}</td>
            <td>${e.department}</td>
            <td>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteEmployee(${i})">
                    Delete
                </button>
            </td>
        </tr>`
        )
        .join("");
}

window.deleteEmployee = index => {
    if (confirm("Delete employee?")) {
        window.db.employees.splice(index, 1);
        saveToStorage();
        renderEmployeesTable();
    }
};

/* =======================
   INIT
======================= */
loadFromStorage();
handleRouting();
window.addEventListener("hashchange", handleRouting);
/* =======================
   DEPARTMENTS (ADMIN)
======================= */
const departmentsTableBody = document.getElementById("departmentsTableBody");
const deptFormCard = document.getElementById("deptFormCard");
const deptForm = document.getElementById("deptForm");
const deptNameInput = document.getElementById("deptName");
const deptDescInput = document.getElementById("deptDesc");

let editingDeptIndex = null;

/* ---- Render Departments ---- */
function renderDepartmentsTable() {
    if (window.db.departments.length === 0) {
        departmentsTableBody.innerHTML = `
            <tr>
                <td colspan="3" class="text-center text-muted">No departments found.</td>
            </tr>
        `;
        return;
    }

    departmentsTableBody.innerHTML = window.db.departments
        .map(
            (dept, index) => `
        <tr>
            <td>${dept.name}</td>
            <td>${dept.description}</td>
            <td>
                <button class="btn btn-sm btn-primary me-1"
                    onclick="editDepartment(${index})">Edit</button>
                <button class="btn btn-sm btn-danger"
                    onclick="deleteDepartment(${index})">Delete</button>
            </td>
        </tr>
    `
        )
        .join("");
}

/* ---- Add Button ---- */
document.getElementById("addDeptBtn").addEventListener("click", () => {
    deptForm.reset();
    editingDeptIndex = null;
    deptFormCard.classList.remove("d-none");
});

/* ---- Cancel Button ---- */
document.getElementById("cancelDeptBtn").addEventListener("click", () => {
    deptFormCard.classList.add("d-none");
});

/* ---- Save Department ---- */
deptForm.addEventListener("submit", e => {
    e.preventDefault();

    const name = deptNameInput.value.trim();
    const description = deptDescInput.value.trim();

    if (!name || !description) return;

    if (editingDeptIndex === null) {
        // ADD
        window.db.departments.push({ name, description });
    } else {
        // EDIT
        window.db.departments[editingDeptIndex] = { name, description };
    }

    saveToStorage();
    renderDepartmentsTable();
    deptFormCard.classList.add("d-none");
});

/* ---- Edit ---- */
window.editDepartment = index => {
    const dept = window.db.departments[index];
    deptNameInput.value = dept.name;
    deptDescInput.value = dept.description;
    editingDeptIndex = index;
    deptFormCard.classList.remove("d-none");
};

/* ---- Delete ---- */
window.deleteDepartment = index => {
    if (confirm("Delete this department?")) {
        window.db.departments.splice(index, 1);
        saveToStorage();
        renderDepartmentsTable();
    }
};
/* =========================
   ACCOUNTS (ADMIN)
========================= */

const accountsTableBody = document.getElementById("accountsTableBody");
const accountFormCard = document.getElementById("accountForm");
const accountFormWrapper = document.getElementById("accountFormCard");

const accFirst = document.getElementById("accFirst");
const accLast = document.getElementById("accLast");
const accEmail = document.getElementById("accEmail");
const accPassword = document.getElementById("accPassword");
const accRole = document.getElementById("accRole");
const accVerified = document.getElementById("accVerified");

let editingAccountIndex = null;

/* ---- Render Accounts Table ---- */
function renderAccountsTable() {
    if (!accountsTableBody) return;

    if (window.db.accounts.length === 0) {
        accountsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">No accounts found.</td>
            </tr>
        `;
        return;
    }

    accountsTableBody.innerHTML = window.db.accounts.map((acc, index) => `
        <tr>
            <td>${acc.first} ${acc.last}</td>
            <td>${acc.email}</td>
            <td>${acc.role.charAt(0).toUpperCase() + acc.role.slice(1)}</td>
            <td>${acc.verified ? "✅" : "❌"}</td>
            <td>
                <button class="btn btn-sm btn-primary me-1"
                    onclick="editAccount(${index})">Edit</button>
                <button class="btn btn-sm btn-warning me-1"
                    onclick="resetPassword(${index})">Reset Password</button>
                <button class="btn btn-sm btn-danger"
                    onclick="deleteAccount(${index})">Delete</button>
            </td>
        </tr>
    `).join("");
}

/* ---- Add Account ---- */
document.getElementById("addAccountBtn")?.addEventListener("click", () => {
    accountFormWrapper.classList.remove("d-none");
    accountFormWrapper.querySelector("form").reset();
    editingAccountIndex = null;
});

/* ---- Cancel ---- */
document.getElementById("cancelAccountBtn")?.addEventListener("click", () => {
    accountFormWrapper.classList.add("d-none");
});

/* ---- Save Account ---- */
document.getElementById("accountForm")?.addEventListener("submit", e => {
    e.preventDefault();

    const accountData = {
        first: accFirst.value.trim(),
        last: accLast.value.trim(),
        email: accEmail.value.trim(),
        password: accPassword.value,
        role: accRole.value,
        verified: accVerified.checked
    };

    if (editingAccountIndex === null) {
        // Check duplicate email
        if (window.db.accounts.some(a => a.email === accountData.email)) {
            alert("Email already exists.");
            return;
        }
        window.db.accounts.push(accountData);
    } else {
        window.db.accounts[editingAccountIndex] = {
            ...window.db.accounts[editingAccountIndex],
            ...accountData
        };
    }

    saveToStorage();
    renderAccountsTable();
    accountFormWrapper.classList.add("d-none");
});

/* ---- Edit ---- */
window.editAccount = index => {
    const acc = window.db.accounts[index];

    accFirst.value = acc.first;
    accLast.value = acc.last;
    accEmail.value = acc.email;
    accPassword.value = acc.password;
    accRole.value = acc.role;
    accVerified.checked = acc.verified;

    editingAccountIndex = index;
    accountFormWrapper.classList.remove("d-none");
};

/* ---- Delete ---- */
window.deleteAccount = index => {
    if (confirm("Delete this account?")) {
        window.db.accounts.splice(index, 1);
        saveToStorage();
        renderAccountsTable();
    }
};

/* ---- Reset Password ---- */
window.resetPassword = index => {
    const newPass = prompt("Enter new password:");
    if (!newPass) return;

    window.db.accounts[index].password = newPass;
    saveToStorage();
    alert("Password reset successful.");
};
/* =========================
   REQUEST SYSTEM
========================= */

const requestsTableBody = document.getElementById("requestsTableBody");
const itemsContainer = document.getElementById("itemsContainer");
const requestForm = document.getElementById("requestForm");

/* ---- Add Item Row ---- */
function addItemRow(name = "", qty = 1) {
    const row = document.createElement("div");
    row.className = "d-flex gap-2 mb-2";

    row.innerHTML = `
        <input type="text" class="form-control item-name"
            placeholder="Item name" value="${name}" required>

        <input type="number" min="1" class="form-control item-qty"
            value="${qty}" style="max-width:90px" required>

        <button type="button" class="btn btn-danger btn-sm remove-item">
            ×
        </button>
    `;

    row.querySelector(".remove-item").addEventListener("click", () => {
        row.remove();
    });

    itemsContainer.appendChild(row);
}

/* ---- Add First Row On Modal Open ---- */
document.getElementById("requestModal")
    .addEventListener("shown.bs.modal", () => {
        itemsContainer.innerHTML = "";
        addItemRow();
    });

document.getElementById("addItemBtn")
    .addEventListener("click", () => addItemRow());

/* ---- Submit Request ---- */
requestForm.addEventListener("submit", e => {
    e.preventDefault();

    const type = document.getElementById("requestType").value;

    const itemNames = document.querySelectorAll(".item-name");
    const itemQtys = document.querySelectorAll(".item-qty");

    if (itemNames.length === 0) {
        alert("Add at least one item.");
        return;
    }

    const items = [];

    itemNames.forEach((input, i) => {
        if (input.value.trim()) {
            items.push({
                name: input.value.trim(),
                qty: parseInt(itemQtys[i].value)
            });
        }
    });

    if (items.length === 0) {
        alert("Add valid item.");
        return;
    }

    window.db.requests.push({
        type: type,
        items: items,
        status: "Pending",
        date: new Date().toLocaleDateString(),
        employeeEmail: currentUser.email
    });

    saveToStorage();
    renderRequests();

    bootstrap.Modal.getInstance(
        document.getElementById("requestModal")
    ).hide();
});

/* ---- Render Requests ---- */
function renderRequests() {
    if (!requestsTableBody) return;

    let data = [];

    if (currentUser.role === "admin") {
        data = window.db.requests;
    } else {
        data = window.db.requests.filter(
            r => r.employeeEmail === currentUser.email
        );
    }

    if (data.length === 0) {
        requestsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">
                    No requests yet.
                </td>
            </tr>
        `;
        return;
    }

    requestsTableBody.innerHTML = data.map(req => {
        const realIndex = window.db.requests.indexOf(req);

        const itemsList = req.items
            .map(i => `${i.name} (x${i.qty})`)
            .join("<br>");

        return `
            <tr>
                <td>${req.type}</td>
                <td>${itemsList}</td>
                <td>${req.date}</td>
                <td>
                    <span class="badge ${
                        req.status === "Approved"
                            ? "bg-success"
                            : req.status === "Rejected"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                    }">
                        ${req.status}
                    </span>
                </td>

                <td class="role-admin">
                    ${
                        currentUser.role === "admin"
                            ? `
                                <button class="btn btn-sm btn-success me-1"
                                    onclick="updateRequestStatus(${realIndex}, 'Approved')">
                                    Approve
                                </button>

                                <button class="btn btn-sm btn-danger me-1"
                                    onclick="updateRequestStatus(${realIndex}, 'Rejected')">
                                    Reject
                                </button>

                                <button class="btn btn-sm btn-warning"
                                    onclick="updateRequestStatus(${realIndex}, 'Pending')">
                                    Pending
                                </button>
                              `
                            : ""
                    }
                </td>
            </tr>
        `;
    }).join("");
}

/* ---- Update Status (Admin Only) ---- */
window.updateRequestStatus = (index, status) => {
    if (!currentUser || currentUser.role !== "admin") return;

    window.db.requests[index].status = status;
    saveToStorage();
    renderRequests();
};

/* ---- Auto Render on Page Load ---- */
renderAccountsTable();