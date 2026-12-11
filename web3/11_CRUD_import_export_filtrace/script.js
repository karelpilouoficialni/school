// Načteme uložené produkty. Pokud neexistují, vytvoříme prázdné pole.
let produkty = JSON.parse(localStorage.getItem("produkty")) || [];

// READ – zobrazíme produkty v tabulce.
function zobrazit() {
    let tabulka = document.getElementById("tabulka");
    tabulka.innerHTML = "";
    // Načteme hledaný text a převedeme jej na malá písmena.
    let hledat = document.getElementById("hledat").value.toLowerCase();
    // Načteme maximální cenu jako text (prázdná hodnota znamená bez omezení).
    let maxCena = document.getElementById("maxCena").value;
    let minCena = document.getElementById("minCena").value;


    for (let i = 0; i < produkty.length; i++) {
        // Přeskočíme produkt, jehož název neobsahuje hledaný text.
        if (!produkty[i].nazev.toLowerCase().includes(hledat)) continue;
        // Přeskočíme produkt, který je dražší než zadaná maximální cena.
        if (maxCena !== "" && produkty[i].cena > Number(maxCena)) continue;
        // Přeskočíme produkt, který je levnější než zadaná minimální cena.
        if (minCena !== "" && produkty[i].cena < Number(minCena)) continue;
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

// EXPORT – stáhneme data z localStorage jako JSON soubor.
function exportovat() {
    let data = localStorage.getItem("produkty") || "[]";
    let soubor = new Blob([data], { type: "application/json" });
    let odkaz = document.createElement("a");
    odkaz.href = URL.createObjectURL(soubor);
    odkaz.download = "produkty.json";
    odkaz.click();
    URL.revokeObjectURL(odkaz.href);
}

// IMPORT – přečteme JSON soubor a uložíme produkty.
async function importovat(event) {
    let soubor = event.target.files[0];
    if (!soubor) return;
    try {
        let data = JSON.parse(await soubor.text());
        // Ověříme, že soubor obsahuje pole platných produktů.
        if (!Array.isArray(data) || !data.every(p => p && typeof p.nazev === "string" && p.nazev.trim() !== "" && Number.isFinite(p.cena) && p.cena >= 0)) {
            throw new Error("Neplatná data");
        }
        if (confirm("Import nahradí stávající produkty. Pokračovat?")) {
            produkty = data;
            ulozit();
        }
    } catch (chyba) {
        alert("Data se nepodařilo importovat. Zkontrolujte JSON soubor.");
    }
    event.target.value = "";
}

// Po otevření stránky zobrazíme uložená data.
zobrazit();
