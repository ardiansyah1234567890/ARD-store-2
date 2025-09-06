const USERNAME = "admin";
const PASSWORD = "12345";

function login() {
  let u = document.getElementById("username").value;
  let p = document.getElementById("password").value;
  if (u === USERNAME && p === PASSWORD) {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("adminPage").style.display = "block";
    loadAdminList();
  } else {
    document.getElementById("loginMsg").innerText = "Login gagal!";
  }
}

document.getElementById("addAccountForm").addEventListener("submit", e => {
  e.preventDefault();
  let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
  let newAcc = {
    title: document.getElementById("title").value,
    rank: document.getElementById("rank").value,
    level: document.getElementById("level").value,
    vault: document.getElementById("vault").value,
    diamond: document.getElementById("diamond").value,
    price: parseInt(document.getElementById("price").value),
    desc: document.getElementById("desc").value,
    image: document.getElementById("image").value
  };
  accounts.push(newAcc);
  localStorage.setItem("accounts", JSON.stringify(accounts));
  loadAdminList();
  alert("Akun berhasil ditambahkan!");
  e.target.reset();
});

function loadAdminList() {
  let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
  let list = document.getElementById("adminList");
  list.innerHTML = "";
  accounts.forEach((acc, i) => {
    let li = document.createElement("li");
    li.textContent = `${acc.title} - Rp ${acc.price.toLocaleString()}`;
    list.appendChild(li);
  });
}
