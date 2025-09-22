const API = "http://localhost:5000";

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();

  if (data.success) {
    document.getElementById("loginSection").classList.add("hidden");
    document.getElementById("dashboardSection").classList.remove("hidden");
    fetchIssues();
  } else {
    document.getElementById("loginMsg").innerText = data.message;
  }
}

async function fetchIssues() {
  const res = await fetch(`${API}/admin/issues`);
  const issues = await res.json();
  const tbody = document.querySelector("#issuesTable tbody");
  tbody.innerHTML = "";

  issues.reverse().forEach((i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i._id}</td>
      <td>${i.department}</td>
      <td>${i.description}</td>
      <td>${i.priority}</td>
      <td><span class="status ${i.status}">${i.status}</span></td>
      <td>${i.verified || "-"}</td>
      <td>${i.forwarded ? "Yes" : "No"}</td>
      <td class="actions">
        <button onclick="verifyIssue('${i._id}','Real')">Real</button>
        <button onclick="verifyIssue('${i._id}','Fake')">Fake</button>
        <button onclick="forwardIssue('${i._id}')">Forward</button>
        <button onclick="toggleStatus('${i._id}')">Toggle</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function verifyIssue(id, status) {
  await fetch(`${API}/admin/issues/${id}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  fetchIssues();
}

async function forwardIssue(id) {
  await fetch(`${API}/admin/issues/${id}/forward`, { method: "POST" });
  alert("Issue forwarded to authority!");
  fetchIssues();
}

async function toggleStatus(id) {
  await fetch(`${API}/admin/issues/${id}/toggle`, { method: "POST" });
  fetchIssues();
}
