
import {
    createRequest,
    updateRequest
} from "./api.js";

import {
    loadData
} from "./table.js";

let currentUser = null;
let editingId = null;

const JAKUBEC_DEPARTMENTS = [
    "Montáže 1, 3",
    "Lakovna"
];

export function initModal(user) {

    currentUser = user;

    const btn =
        document.getElementById("addRequestBtn");

    const modal =
        document.getElementById("modal");

    const modalContent =
        document.querySelector(".modal-content");

    if (btn) {
        btn.onclick = () => {
            openAddModal();
        };
    }

    modal.addEventListener("click", closeModal);

    modalContent.addEventListener(
        "click",
        e => e.stopPropagation()
    );

    window.saveRequest = saveRequest;
    window.closeModal = closeModal;
}

/*
 * =====================================================
 * OVĚŘENÍ UŽIVATELE
 * =====================================================
 */

function isJakubec() {

    const username = (
        currentUser?.username ||
        currentUser?.Username ||
        ""
    ).trim().toLowerCase();

    return username === "jakubec";
}

/*
 * =====================================================
 * NASTAVENÍ VÝBĚRU STŘEDISKA
 * =====================================================
 */

function setDepartmentOptions(selectedDepartment = "") {

    const department =
        document.getElementById("department");

    if (!department) return;

    department.innerHTML = "";

    let departments = [];

    // EDITACE EXISTUJÍCÍHO POŽADAVKU
    if (editingId !== null) {

        departments = [
            selectedDepartment
        ];

    }

    // NOVÝ POŽADAVEK – JAKUBEC
    else if (isJakubec()) {

        departments = [
            ...JAKUBEC_DEPARTMENTS
        ];

    }

    // NOVÝ POŽADAVEK – OSTATNÍ UŽIVATELÉ
    else {

        departments = [
            currentUser?.department ||
            currentUser?.Department ||
            ""
        ];
    }

    departments.forEach(value => {

        const option =
            document.createElement("option");

        option.value = value;
        option.textContent =
            value || "Nevybráno";

        department.appendChild(option);
    });

    department.value =
        selectedDepartment || departments[0] || "";

    // Editace je vždy zamčená.
    // Při vytváření může vybírat pouze Jakubec.
    department.disabled =
        editingId !== null || !isJakubec();
}

/*
 * =====================================================
 * NOVÝ POŽADAVEK
 * =====================================================
 */

function openAddModal() {

    editingId = null;

    document.getElementById("modalTitle").innerText =
        "Nová pozice";

    clearFields();

    document.getElementById("positionsCount").value = 1;

    document.getElementById(
        "positionsCountContainer"
    ).style.display = "block";

    setDepartmentOptions();

    applyRoleVisibility();

    document.getElementById("status").value = "NEW";

    showModal();
}

/*
 * =====================================================
 * EDITACE POŽADAVKU
 * =====================================================
 */

export function openEditModal(row) {

    editingId = row.Id;

    document.getElementById("modalTitle").innerText =
        "Editace pozice";

    document.getElementById(
        "positionsCountContainer"
    ).style.display = "none";

    document.getElementById("workerType").value =
        row.WorkerType || "";

    setDepartmentOptions(row.Department || "");

    document.getElementById("positionName").value =
        row.PositionName || "";

    document.getElementById("neededDate").value =
        formatInputDate(row.NeededDate);

    document.getElementById("candidateName").value =
        row.CandidateName || "";

    document.getElementById("expectedStartDate").value =
        formatInputDate(row.ExpectedStartDate);

    document.getElementById("note").value =
        row.Note || "";

    applyRoleVisibility();

    const status =
        document.getElementById("status");

    if (
        status.querySelector(
            `option[value="${row.Status}"]`
        )
    ) {
        status.value = row.Status;
    } else {
        status.value = "NEW";
    }

    showModal();
}

/*
 * =====================================================
 * VIDITELNOST POLÍ PODLE ROLE
 * =====================================================
 */

function applyRoleVisibility() {

    const role = (
        currentUser?.role ||
        currentUser?.Role ||
        ""
    ).toUpperCase();

    const isHR =
        role === "HR" ||
        role === "ADMIN";

    const hrFields =
        document.querySelectorAll(".hr-fields");

    hrFields.forEach(el => {

        el.style.display =
            isHR ? "block" : "none";
    });

    const status =
        document.getElementById("status");

    if (!status) return;

    if (isHR) {

        status.innerHTML = `
            <option value="NEW">Nový</option>
            <option value="IN_RECRUITMENT">Probíhá nábor</option>
            <option value="CANDIDATE_FOUND">Kandidát nalezen</option>
            <option value="START_CONFIRMED">Nástup potvrzen</option>
            <option value="COMPLETED">Splněno</option>
            <option value="CANCELLED">Zrušeno</option>
        `;

    } else {

        status.innerHTML = `
            <option value="NEW">Nový</option>
            <option value="CANCELLED">Zrušeno</option>
        `;
    }
}

/*
 * =====================================================
 * VYČIŠTĚNÍ FORMULÁŘE
 * =====================================================
 */

function clearFields() {

    [
        "workerType",
        "department",
        "positionName",
        "positionsCount",
        "neededDate",
        "candidateName",
        "expectedStartDate",
        "status",
        "note"
    ].forEach(id => {

        const el =
            document.getElementById(id);

        if (el) {
            el.value = "";
        }
    });
}

/*
 * =====================================================
 * OTEVŘENÍ / ZAVŘENÍ MODALU
 * =====================================================
 */

function showModal() {

    document.getElementById("modal").style.display =
        "block";
}

function closeModal() {

    document.getElementById("modal").style.display =
        "none";
}

/*
 * =====================================================
 * ULOŽENÍ POŽADAVKU
 * =====================================================
 */

async function saveRequest() {

    const payload = {

        workerType:
        document.getElementById("workerType").value,

        positionName:
        document.getElementById("positionName").value,

        positionsCount:
            parseInt(
                document.getElementById("positionsCount").value || 1
            ),

        neededDate:
        document.getElementById("neededDate").value,

        candidateName:
        document.getElementById("candidateName").value,

        expectedStartDate:
        document.getElementById("expectedStartDate").value,

        status:
        document.getElementById("status").value,

        note:
        document.getElementById("note").value
    };

    let result;

    if (editingId !== null) {

        payload.id = editingId;

        result = await updateRequest(payload);

    } else {

        payload.department =
            document.getElementById("department").value;

        result = await createRequest(payload);
    }

    if (result.success) {

        closeModal();

        loadData();

    } else {

        alert("Chyba při ukládání");

        console.error(result);
    }
}

/*
 * =====================================================
 * FORMÁTOVÁNÍ DATA
 * =====================================================
 */

function formatInputDate(value) {

    if (!value) return "";

    const date = new Date(value);

    return date.toISOString().split("T")[0];
}
