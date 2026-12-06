
let users = [];

function showPage(page) {
  document.querySelectorAll('.page')
    .forEach(p => p.classList.remove('active'));

  document.getElementById(page)
    .classList.add('active');
}

function addUser() {
  const name = document.getElementById('username').value.trim();
  const phone = document.getElementById('phone').value.trim();

  if (!name || !phone) {
    alert("Remplissez tous les champs");
    return;
  }

  users.push({
    name: name,
    phone: phone
  });

  document.getElementById('username').value = '';
  document.getElementById('phone').value = '';

  updateDashboard();
}

function updateDashboard() {
  document.getElementById('total').textContent = users.length;

  document.getElementById('actifs').textContent = 0;
  document.getElementById('expires').textContent = 0;

  document.getElementById('userList').innerHTML =
    users.map((u, i) =>
      `<p>${i + 1}. ${u.name} - ${u.phone}</p>`
    ).join('');
}

showPage('users');
