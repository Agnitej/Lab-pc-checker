const SUPABASE_URL =
    "https://ncbdzfmnvxolhgckgubd.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_YoC5EuX3vA_v9xMCpVCOsw_lR0IWIqQ";

function renderTable(data) {

    const tbody =
        document.querySelector("#sessionsTable tbody");

    tbody.innerHTML = "";

    const sorted = [...data].sort((a, b) =>
        (b.login_time || "").localeCompare(a.login_time || "")
    );

    let previousPersonId = null;
    const prev = sorted.find(r =>
        r.status !== "Active" && r.status !== "Locked"
    );
    if (prev) previousPersonId = prev.id;

    data.forEach(row => {

        const status = row.status || (row.logout_time ? "Logged Out" : "Active");

        let cssClass = "row-white";
        if (status === "Active") {
            cssClass = "row-green";
        } else if (status === "Locked") {
            cssClass = "row-yellow";
        } else if (row.id === previousPersonId) {
            cssClass = "row-grey";
        }

        tbody.innerHTML += `
        <tr class="${cssClass}">
            <td>${row.id}</td>
            <td>${row.nt_id || ""}</td>
            <td>${row.pc_name || ""}</td>
            <td>${status}</td>
            <td>${row.login_time || ""}</td>
            <td>${row.logout_time || ""}</td>
        </tr>`;
    });
}

async function loadData() {

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/sessions?select=*`,
        {
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`
            }
        }
    );

    const data = await response.json();
    renderTable(data);
}

// ── TEST CASES ───────────────────────────────────────────────────────────────

function testNormalLogin() {
    renderTable([
        { id: 1, nt_id: "alice",   pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 08:00:00", logout_time: "2026-06-07 08:30:00" },
        { id: 2, nt_id: "bob",     pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 09:00:00", logout_time: "2026-06-07 09:45:00" },
        { id: 3, nt_id: "charlie", pc_name: "LAB-PC-01", status: "Active",        login_time: "2026-06-07 10:00:00", logout_time: null },
    ]);
}

function testForcedLogout() {
    renderTable([
        { id: 1, nt_id: "alice",   pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 08:00:00", logout_time: "2026-06-07 08:30:00" },
        { id: 2, nt_id: "bob",     pc_name: "LAB-PC-01", status: "Forced Logout", login_time: "2026-06-07 09:00:00", logout_time: null },
        { id: 3, nt_id: "charlie", pc_name: "LAB-PC-01", status: "Active",        login_time: "2026-06-07 10:00:00", logout_time: null },
    ]);
}

function testLockedUser() {
    renderTable([
        { id: 1, nt_id: "alice",   pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 08:00:00", logout_time: "2026-06-07 08:30:00" },
        { id: 2, nt_id: "bob",     pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 09:00:00", logout_time: "2026-06-07 09:45:00" },
        { id: 3, nt_id: "charlie", pc_name: "LAB-PC-01", status: "Locked",        login_time: "2026-06-07 10:00:00", logout_time: null },
    ]);
}

function testNobodyOnline() {
    renderTable([
        { id: 1, nt_id: "alice",   pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 08:00:00", logout_time: "2026-06-07 08:30:00" },
        { id: 2, nt_id: "bob",     pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 09:00:00", logout_time: "2026-06-07 09:45:00" },
        { id: 3, nt_id: "charlie", pc_name: "LAB-PC-01", status: "Disconnected",  login_time: "2026-06-07 10:00:00", logout_time: "2026-06-07 10:30:00" },
    ]);
}

function testLockedThenForced() {
    renderTable([
        { id: 1, nt_id: "alice",   pc_name: "LAB-PC-01", status: "Logged Out",    login_time: "2026-06-07 08:00:00", logout_time: "2026-06-07 08:30:00" },
        { id: 2, nt_id: "bob",     pc_name: "LAB-PC-01", status: "Forced Logout", login_time: "2026-06-07 09:00:00", logout_time: "2026-06-07 10:00:00" },
        { id: 3, nt_id: "charlie", pc_name: "LAB-PC-01", status: "Active",        login_time: "2026-06-07 10:00:00", logout_time: null },
        { id: 4, nt_id: "dave",    pc_name: "LAB-PC-01", status: "Recovered",     login_time: "2026-06-07 07:00:00", logout_time: "2026-06-07 07:50:00" },
    ]);
}

loadData();

setInterval(loadData, 10000);