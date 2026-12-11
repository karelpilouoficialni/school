const creteUserButton = document.getElementById("creteUserButton");

// Načtení uživatelů z LocalStorage, poté co se načte stránka
document.addEventListener("DOMContentLoaded", function () {
  loadUsers();
});

// Funkce pro načtení dat ze LocalStorage
function loadUsers() {
  // Získání dat, || [] znamená defaultní hodnota pokud users neexistuje
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // Načtení seznamu
  const userList = document.getElementById("userList");
  userList.innerHTML = "";
  users.forEach((user) => {
    // Vytvoření nového prvku tr
    const listItem = document.createElement("tr");
    // Vytvoření nového řádku v tabulce
    // `` speciální znak zpětné uvozovky, který se v JS používá pro vytvoření šablony řetězce, do kterého můžeme vkládat i proměnné
    listItem.innerHTML = `
    <td>${user.name}</td>
    <td>${user.email}</td>
    <td><button onclick="editUser(${user.id})" id="editButton">Upravit</button></td>
    <td><button onclick="deleteUser(${user.id})" id="deleteButton">Smazat</button></td>`;
    //Vložení potomka - listItem (jeden konkrétní řádek) do rodiče - userList (celá tabulka)
    userList.appendChild(listItem);
  });
}

// Funkce pro vložení dat do LocalStorage
function createUser() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;

  //Pokud nejsou vstupy prázdné
  if (name && email) {
    // Získání dat, || [] znamená defaultní hodnota pokud users neexistuje
    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Vytvoření nového uživatele, ID musí být unikátní kvůli jednoznačnému rozpoznání, proto zvolen čas
    const newUser = {
      id: new Date().getTime(),
      name: name,
      email: email,
    };

    // Vložení nového uživatele do pole
    users.push(newUser);

    // Uložení pole zpět do localStorage
    localStorage.setItem("users", JSON.stringify(users));

    //Refresh seznamu
    loadUsers();

    //Nastavení vstupů na prázdné řetězce
    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
  } else {
    alert("Zadejte všechny povinné vstupy");
  }
}

// Funkce pro editaci dat v LocalStorage
function editUser(userId) {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  // Potvrzovací zpráva, zda nám nevadí, že přijdeme o neuložené data
  const confirmationMessage =
    "Opravdu chcete editovat? Neuložené změny mohou být ztraceny.";

  // Pokud je jméno nebo email vyplněný voláme zprávu
  if (name || email) {
    // Potvrzovací alert
    const userConfirmation = window.confirm(confirmationMessage);
    if (!userConfirmation) {
      return;
    }
  }

  // Získání dat, || [] znamená defaultní hodnota pokud users neexistuje
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // Vyhledání uživatele podle unikátního ID a arrow funkce find
  const userToEdit = users.find((user) => user.id === userId);

  // Načtení dat editovaného uživatele do vstupů
  document.getElementById("name").value = userToEdit.name;
  document.getElementById("email").value = userToEdit.email;

  // Odstranění uživatele z pole
  finalDelete(userId);
}

// Při vypnutí obrazovky jsou data automaticky uloženy do pole, abychom o ně nepřišli
window.addEventListener("beforeunload", createUser);

// Funkce pro odstranění dat v LocalStorage
function deleteUser(userId) {
  // Potvrzovací zpráva, zda chceme o data přijít
  const confirmationMessage = "Opravdu chcete smazat záznam?";

  const userConfirmation = window.confirm(confirmationMessage);
  if (!userConfirmation) {
    return;
  }

  // Odstranění uživatele z pole
  finalDelete(userId);
}

// Funkce pro odstranění prvku z LocalStorage pomocí ID
function finalDelete(userId) {
  // Získání dat, || [] znamená defaultní hodnota pokud users neexistuje
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // Vyhledání uživatele podle ID, kdy si uloží všechny uživatele kromě toho s hledaným ID, arrow funkce filter
  const filteredUsers = users.filter((user) => user.id !== userId);

  // Uložení pole do LocalStorage
  localStorage.setItem("users", JSON.stringify(filteredUsers));

  // Refresh
  loadUsers();
}

creteUserButton.addEventListener("click", createUser);
