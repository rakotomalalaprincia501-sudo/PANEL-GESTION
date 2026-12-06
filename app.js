
let users = JSON.parse(localStorage.getItem("users")) || [];
let admins = JSON.parse(localStorage.getItem("admins")) || [];

function saveData() {
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("admins", JSON.stringify(admins));
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");
}

function addUser() {
    const name = document.getElementById("userName").value.trim();
    const phone = document.getElementById("userPhone").value.trim();
    const decoder = document.getElementById("userDecoder").value.trim();
    const type = document.getElementById("userType").value;

    if (!name || !phone || !decoder) {
        alert("Fenoy daholo ny informations!");
        return;
    }

    users.push({
        id: Date.now(),
        name: name,
        phone: phone,
        decoder: decoder,
        type: type,
        date: new Date().toISOString().split("T")[0],
        days: 30
    });

    saveData();

    document.getElementById("userName").value = "";
    document.getElementById("userPhone").value = "";
    document.getElementById("userDecoder").value = "";

    displayUsers();
    updateDashboard();

    alert("Utilisateur ajouté avec succès!");
}

function displayUsers() {
    const list = document.getElementById("userList");
    const search = document.getElementById("searchUser").value.toLowerCase();

    list.innerHTML = "";

    users.filter(user =>
        user.name.toLowerCase().includes(search) ||
        user.phone.includes(search) ||
        user.decoder.toLowerCase().includes(search)
    ).forEach(user => {
        list.innerHTML += `
            <div class="card">
                <h3>${escapeHTML(user.name)}</h3>
                <p>Téléphone: ${escapeHTML(user.phone)}</p>
                <p>Décodeur: ${escapeHTML(user.decoder)}</p>
                <p>Type: ${escapeHTML(user.type)}</p>
                <p>Expiration: ${getExpiration(user)}</p>
                <button onclick="deleteUser(${user.id})">
                    Supprimer
                </button>
            </div>
        `;
    });

    displaySubscriptions();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getExpiration(user) {
    const date = new Date(user.date + "T00:00:00");
    date.setDate(date.getDate() + user.days);
    return date.toLocaleDateString("fr-FR");
}

function isActive(user) {
    const expiration = new Date(user.date + "T00:00:00");
    expiration.setDate(expiration.getDate() + user.days);
    return expiration >= new Date(new Date().toDateString());
}

function deleteUser(id) {
    if (!confirm("Supprimer cet utilisateur ?")) return;

    users = users.filter(user => user.id !== id);
    saveData();
    displayUsers();
    updateDashboard();
}

function displaySubscriptions() {
    const list = document.getElementById("subscriptionList");
    list.innerHTML = "";

    users.forEach(user => {
        list.innerHTML += `
            <div class="card">
                <h3>${escapeHTML(user.name)}</h3>
                <p>Type: ${escapeHTML(user.type)}</p>
                <p>Expiration: ${getExpiration(user)}</p>
                <p>Statut: ${isActive(user) ? "Actif" : "Expiré"}</p>
                <button onclick="renewUser(${user.id})">
                    Renouveler 30 jours
                </button>
            </div>
        `;
    });
}

function renewUser(id) {
    const user = users.find(u => u.id === id);
    if (!user) return;

    if (isActive(user)) {
        const expiration = new Date(user.date + "T00:00:00");
        expiration.setDate(expiration.getDate() + user.days);
        user.date = expiration.toISOString().split("T")[0];
        user.days = 30;
    } else {
        user.date = new Date().toISOString().split("T")[0];
        user.days = 30;
    }

    saveData();
    displayUsers();
    updateDashboard();
    alert("Abonnement renouvelé!");
}

function addAdmin() {
    const name = document.getElementById("adminName").value.trim();
    const password = document.getElementById("adminPassword").value;

    if (!name || !password) {
        alert("Remplissez tous les champs!");
        return;
    }

    admins.push({ name, password });
    saveData();

    document.getElementById("adminName").value = "";
    document.getElementById("adminPassword").value = "";

    displayAdmins();
    alert("Administrateur ajouté!");
}

function displayAdmins() {
    const list = document.getElementById("adminList");
    list.innerHTML = "";

    admins.forEach((admin, index) => {
        list.innerHTML += `
            <div class="card">
                <p>${escapeHTML(admin.name)}</p>
                <button onclick="deleteAdmin(${index})">
                    Supprimer
                </button>
            </div>
        `;
    });
}

function deleteAdmin(index) {
    if (!confirm("Supprimer cet administrateur ?")) return;

    admins.splice(index, 1);
    saveData();
    displayAdmins();
}

function updateDashboard() {
    document.getElementById("totalUsers").textContent = users.length;

    document.getElementById("activeSubs").textContent =
        users.filter(isActive).length;

    document.getElementById("expiredSubs").textContent =
        users.filter(user => !isActive(user)).length;
}

function exportData() {
    const data = JSON.stringify({ users, admins }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "panel-backup.json";
    a.click();

    URL.revokeObjectURL(url);
}

function resetData() {
    if (!confirm("Effacer toutes les données ?")) return;

    users = [];
    admins = [];
    saveData();

    displayUsers();
    displayAdmins();
    updateDashboard();
}

document.addEventListener("DOMContentLoaded", () => {
    displayUsers();
    displayAdmins();
    updateDashboard();
});
