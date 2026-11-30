// Načteme uložené produkty. Pokud neexistují, vytvoříme prázdné pole.
let produkty = JSON.parse(localStorage.getItem("produkty")) || [];

// READ – zobrazíme produkty v tabulce.
function zobrazit() {
    let tabulka = document.getElementById("tabulka");
    tabulka.innerHTML = "";
    for (let i = 0; i < produkty.length; i++) {
        let radek = tabulka.insertRow();
        radek.insertCell().textContent = produkty[i].nazev;
        radek.insertCell().textContent = produkty[i].cena + " Kč";
        radek.insertCell().innerHTML = `<button onclick="upravit(${i})">Upravit</button>
            <button class="smazat" onclick="smazat(${i})">Smazat</button>`;
    }
}

// Uložíme celé pole a obnovíme tabulku.
function ulozit() {
    localStorage.setItem("produkty", JSON.stringify(produkty));
    zobrazit();
}

// CREATE – přidáme nový produkt z formuláře.
function pridat(event) {
    event.preventDefault();
    let nazev = document.getElementById("nazev").value.trim();
    let cena = Number(document.getElementById("cena").value);
    if (!nazev) return;
    produkty.push({ nazev: nazev, cena: cena });
    ulozit();
    event.target.reset();
}

// UPDATE – změníme vybraný produkt pomocí dialogů.
function upravit(i) {
    let nazev = prompt("Nový název:", produkty[i].nazev);
    let cena = prompt("Nová cena:", produkty[i].cena);
    if (nazev === null || cena === null) return;
    if (nazev.trim() === "" || cena.trim() === "") return;
    if (!Number.isFinite(Number(cena)) || Number(cena) < 0) return;
    produkty[i] = { nazev: nazev.trim(), cena: Number(cena) };
    ulozit();
}

// DELETE – odstraníme jeden produkt podle jeho indexu.
function smazat(i) {
    produkty.splice(i, 1);
    ulozit();
}

// Po otevření stránky zobrazíme uložená data.
zobrazit();
