// pole pro vsechny transakce
let transakce = [];

// id zaznamu, ktery zrovna upravujeme. null znamena novy zaznam.
let upravovaneId = null;

// ziskame formular a vstupni pole
const formular = document.getElementById("formularTransakce");
const datumInput = document.getElementById("datum");
const typInput = document.getElementById("typ");
const kategorieInput = document.getElementById("kategorie");
const popisInput = document.getElementById("popis");
const castkaInput = document.getElementById("castka");
const formularKategorie = document.getElementById("formularKategorie");
const novaKategorieInput = document.getElementById("novaKategorie");

// mista v html, kam vkladame vysledky
const tabulka = document.getElementById("tabulka");
const tabulkaTelo = document.getElementById("tabulkaTela");
const prazdnyStav = document.getElementById("prazdnyStav");
const souhrnPrijmy = document.getElementById("souhrnPrijmy");
const souhrnVydaje = document.getElementById("souhrnVydaje");
const souhrnBilance = document.getElementById("souhrnBilance");
const pocetZaznamu = document.getElementById("pocetZaznamu");
const zprava = document.getElementById("zprava");
const tlacitkoOdeslat = document.getElementById("tlacitkoOdeslat");
const tlacitkoZrusit = document.getElementById("tlacitkoZrusit");
const tlacitkoExport = document.getElementById("tlacitkoExport");
const tlacitkoImport = document.getElementById("tlacitkoImport");
const souborImport = document.getElementById("souborImport");
const hledatInput = document.getElementById("hledat");
const filtrTyp = document.getElementById("filtrTyp");
const razeni = document.getElementById("razeni");

// klic pro localstorage
const KLIC = "ucetnictvi_transakce";
const KLIC_KATEGORIE = "ucetnictvi_kategorie";

let kategorie = ["Jídlo", "Doprava", "Mzda", "Bydlení"];

// ulozi data do localstorage
function ulozData() {
    try {
        localStorage.setItem(KLIC, JSON.stringify(transakce));
    } catch (chyba) {
        console.error("Data se nepodařilo uložit.", chyba);
    }
}

function ulozKategorie() {
    try {
        localStorage.setItem(KLIC_KATEGORIE, JSON.stringify(kategorie));
    } catch (chyba) {
        console.error("Kategorie se nepodařilo uložit.", chyba);
    }
}

// prevede castku na kladne cislo, 0 znamena neplatnou hodnotu
function upravCastku(hodnota) {
    const text = String(hodnota).replace(",", ".");
    const castka = parseFloat(text);
    if (isNaN(castka) || castka === 0) {
        return 0;
    }
    return Math.abs(castka);
}

function vykresliKategorie(vybranaKategorie) {
    kategorieInput.options.length = 0;

    const prvni = new Option("Vyber kategorii", "");
    kategorieInput.options[0] = prvni;

    for (let i = 0; i < kategorie.length; i++) {
        kategorieInput.options[kategorieInput.options.length] = new Option(kategorie[i], kategorie[i]);
    }

    if (vybranaKategorie) {
        let existuje = false;
        for (let i = 0; i < kategorie.length; i++) {
            if (kategorie[i] === vybranaKategorie) {
                existuje = true;
                break;
            }
        }
        if (!existuje) {
            kategorieInput.options[kategorieInput.options.length] = new Option(vybranaKategorie, vybranaKategorie);
        }
        kategorieInput.value = vybranaKategorie;
    } else {
        kategorieInput.value = "";
    }
}

function nactiKategorie() {
    try {
        const ulozene = localStorage.getItem(KLIC_KATEGORIE);
        if (ulozene !== null) {
            const nactene = JSON.parse(ulozene);
            if (Array.isArray(nactene)) {
                kategorie = [];
                for (let i = 0; i < nactene.length; i++) {
                    if (typeof nactene[i] === "string" && nactene[i] !== "") {
                        kategorie.push(nactene[i]);
                    }
                }
            }
        }
    } catch (chyba) {
        console.error("Kategorie se nepodařilo načíst.", chyba);
    }
}

// nacte data z localstorage
function nactiData() {
    try {
        const ulozenaData = localStorage.getItem(KLIC);
        if (ulozenaData !== null) {
            transakce = JSON.parse(ulozenaData);
            if (!Array.isArray(transakce)) {
                transakce = [];
            }
            for (let i = 0; i < transakce.length; i++) {
                const castka = upravCastku(transakce[i].castka);
                if (castka === 0) {
                    transakce.splice(i, 1);
                    i--;
                } else {
                    transakce[i].castka = castka;
                }
            }
        }
    } catch (chyba) {
        transakce = [];
        console.error("Data se nepodařilo načíst.", chyba);
    }
}

// zobrazi hlasku, chybu obarvi cervene
function zobrazZpravu(text, jeChyba) {
    zprava.textContent = text;
    if (jeChyba) {
        zprava.className = "zprava chyba";
    } else {
        zprava.className = "zprava";
    }
}

// najde zaznam podle id, kdyz nenajde, vrati null
function najdiTransakci(id) {
    for (let i = 0; i < transakce.length; i++) {
        if (transakce[i].id === id) {
            return transakce[i];
        }
    }
    return null;
}

// vyplni formular hodnotami zaznamu
function naplFormular(polozka) {
    datumInput.value = polozka.datum;
    typInput.value = polozka.typ;
    vykresliKategorie(polozka.kategorie);
    popisInput.value = polozka.popis;
    castkaInput.value = polozka.castka;
}

// prepne formular do rezimu upravy
function zacniUpravu(id) {
    const polozka = najdiTransakci(id);
    if (polozka === null) {
        return;
    }

    upravovaneId = id;
    naplFormular(polozka);
    tlacitkoOdeslat.textContent = "Uložit změny";
    tlacitkoZrusit.hidden = false;
    zobrazZpravu("Upravuješ záznam. Ulož změny nebo úpravu zruš.");
}

// vrati formular do rezimu pridavani
function ukonciUpravu() {
    upravovaneId = null;
    formular.reset();
    tlacitkoOdeslat.textContent = "Přidat záznam";
    tlacitkoZrusit.hidden = true;
}

// smaze zaznam, jen kdyz to uzivatel potvrdi
function smazatTransakci(id) {
    const potvrzeni = confirm("Opravdu chceš smazat tento záznam?");
    if (!potvrzeni) {
        return;
    }

    for (let i = 0; i < transakce.length; i++) {
        if (transakce[i].id === id) {
            transakce.splice(i, 1);
            break;
        }
    }

    ulozData();
    vykresliTabulku();
    zobrazZpravu("Záznam byl smazán.");
}

// prevede datum z yyyy-mm-dd na d. m. yyyy
function formatujDatum(datum) {
    if (!datum || typeof datum !== "string" || datum.length < 10) {
        return "–";
    }
    const rok = parseInt(datum.substring(0, 4), 10);
    const mesic = parseInt(datum.substring(5, 7), 10);
    const den = parseInt(datum.substring(8, 10), 10);
    if (isNaN(rok) || isNaN(mesic) || isNaN(den)) {
        return "–";
    }
    return den + ". " + mesic + ". " + rok;
}

// spocita prijmy, vydaje a bilanci
function aktualizujSouhrn() {
    let prijmy = 0;
    let vydaje = 0;

    for (let i = 0; i < transakce.length; i++) {
        const castka = upravCastku(transakce[i].castka);
        if (castka > 0) {
            if (transakce[i].typ === "prijem") {
                prijmy = prijmy + castka;
            } else {
                vydaje = vydaje + castka;
            }
        }
    }

    souhrnPrijmy.textContent = prijmy + " Kč";
    souhrnVydaje.textContent = vydaje + " Kč";
    souhrnBilance.textContent = (prijmy - vydaje) + " Kč";
}

// vrati transakce po filtrovani a serazeni
function ziskejZobrazeneTransakce() {
    const hledanyText = hledatInput.value.toLowerCase();
    const vybranyTyp = filtrTyp.value;
    const vybraneRazeni = razeni.value;
    let vysledek = [];

    for (let i = 0; i < transakce.length; i++) {
        const polozka = transakce[i];
        const datumText = polozka.datum || "";
        const kategorieText = polozka.kategorie || "";
        const popisText = polozka.popis || "";
        const textZaznamu = (datumText + " " + kategorieText + " " + popisText).toLowerCase();
        const odpovidaHledani = hledanyText === "" || textZaznamu.indexOf(hledanyText) !== -1;
        const odpovidaTypu = vybranyTyp === "vse" || polozka.typ === vybranyTyp;

        if (odpovidaHledani && odpovidaTypu) {
            vysledek.push(polozka);
        }
    }

    vysledek.sort(function (a, b) {
        if (vybraneRazeni === "datum-asc") {
            if (a.datum < b.datum) { return -1; }
            if (a.datum > b.datum) { return 1; }
            return 0;
        }
        if (vybraneRazeni === "castka-desc") {
            return upravCastku(b.castka) - upravCastku(a.castka);
        }
        if (vybraneRazeni === "castka-asc") {
            return upravCastku(a.castka) - upravCastku(b.castka);
        }
        if (a.datum > b.datum) { return -1; }
        if (a.datum < b.datum) { return 1; }
        return 0;
    });

    return vysledek;
}

// vykresli vsechny zaznamy do tabulky
function vykresliTabulku() {
    const zobrazeneTransakce = ziskejZobrazeneTransakce();

    tabulkaTelo.textContent = "";
    tabulka.hidden = zobrazeneTransakce.length === 0;
    prazdnyStav.hidden = zobrazeneTransakce.length > 0;
    if (transakce.length === 0) {
        prazdnyStav.textContent = "Zatím tu nic není. Zaúčtuj první doklad.";
    } else {
        prazdnyStav.textContent = "Žádný záznam neodpovídá filtru.";
    }
    pocetZaznamu.textContent = "(" + zobrazeneTransakce.length + "/" + transakce.length + ")";

    for (let i = 0; i < zobrazeneTransakce.length; i++) {
        const polozka = zobrazeneTransakce[i];
        const radek = tabulkaTelo.insertRow();

        let typText = "Výdaj";
        if (polozka.typ === "prijem") {
            typText = "Příjem";
        }

        const castka = upravCastku(polozka.castka);
        let castkaText = "-" + castka + " Kč";
        if (polozka.typ === "prijem") {
            castkaText = "+" + castka + " Kč";
        }

        let kategorieText = polozka.kategorie;
        if (kategorieText === "" || kategorieText === undefined) {
            kategorieText = "–";
        }

        let popisText = polozka.popis;
        if (popisText === "" || popisText === undefined) {
            popisText = "–";
        }

        const hodnoty = [
            formatujDatum(polozka.datum),
            typText,
            kategorieText,
            popisText,
            castkaText
        ];

        for (let j = 0; j < hodnoty.length; j++) {
            const bunka = radek.insertCell();
            bunka.textContent = hodnoty[j];
            if (j === 1) {
                bunka.className = "typ " + polozka.typ;
            }
            if (j === 4) {
                bunka.className = "castka " + polozka.typ;
            }
        }

        const bunkaAkce = radek.insertCell();
        bunkaAkce.className = "akce";
        const idProHtml = parseInt(polozka.id, 10);
        bunkaAkce.innerHTML = '<button type="button" id="upravit' + idProHtml + '" class="upravit">Upravit</button>' +
            '<button type="button" id="smazat' + idProHtml + '" class="smazat">Smazat</button>';
        document.getElementById("upravit" + idProHtml).addEventListener("click", function () {
            zacniUpravu(polozka.id);
        });
        document.getElementById("smazat" + idProHtml).addEventListener("click", function () {
            smazatTransakci(polozka.id);
        });
    }

    aktualizujSouhrn();
}

// pripravi text pro csv, uvozovky a stredniky osetri zdvojenim uvozovek
function pripravCsvText(hodnota) {
    const text = String(hodnota);
    return '"' + text.replace(/"/g, '""') + '"';
}

// exportuje zaznamy do csv souboru
function exportujCsv() {
    let csv = "id;datum;typ;kategorie;popis;castka\n";

    for (let i = 0; i < transakce.length; i++) {
        const polozka = transakce[i];
        const radek = polozka.id + ";" + polozka.datum + ";" + polozka.typ + ";" +
            pripravCsvText(polozka.kategorie) + ";" +
            pripravCsvText(polozka.popis) + ";" +
            upravCastku(polozka.castka);
        csv += radek + "\n";
    }

    const soubor = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const odkaz = document.createElement("a");
    odkaz.href = URL.createObjectURL(soubor);
    odkaz.download = "zaznamy.csv";
    odkaz.click();
    URL.revokeObjectURL(odkaz.href);
    zobrazZpravu("CSV soubor byl exportován.");
}

// rozdeleni csv radku podle stredniku, umi i text v uvozovkach
function rozdelCsvRadek(radek) {
    const hodnoty = [];
    let aktualni = "";
    let vUvozovkach = false;

    for (let i = 0; i < radek.length; i++) {
        const znak = radek.substring(i, i + 1);

        if (znak === '"') {
            if (vUvozovkach && radek.substring(i + 1, i + 2) === '"') {
                aktualni += '"';
                i++;
            } else {
                vUvozovkach = !vUvozovkach;
            }
        } else if (znak === ";" && !vUvozovkach) {
            hodnoty.push(aktualni);
            aktualni = "";
        } else {
            aktualni += znak;
        }
    }

    hodnoty.push(aktualni);
    return hodnoty;
}

// nacte csv soubor a prida zaznamy do aplikace
function importujCsv() {
    const soubor = souborImport.files[0];
    if (!soubor) {
        return;
    }

    const ctecka = new FileReader();
    ctecka.onload = function () {
        const text = String(ctecka.result).replace(/^\uFEFF/, "");
        const radky = text.split(/\r?\n/);

        if (radky.length === 0) {
            zobrazZpravu("CSV soubor je prázdný.", true);
            souborImport.value = "";
            return;
        }

        const hlavicka = rozdelCsvRadek(radky[0].trim());
        const ocekavana = ["id", "datum", "typ", "kategorie", "popis", "castka"];
        let hlavickaOk = hlavicka.length === ocekavana.length;
        for (let i = 0; i < ocekavana.length && hlavickaOk; i++) {
            if (hlavicka[i].trim().toLowerCase() !== ocekavana[i]) {
                hlavickaOk = false;
            }
        }

        if (!hlavickaOk) {
            zobrazZpravu("CSV má špatnou hlavičku.", true);
            souborImport.value = "";
            return;
        }

        let pridano = 0;
        let preskoceno = 0;
        let prepsano = 0;
        let prepsatVse = null;

        for (let i = 1; i < radky.length; i++) {
            const radek = radky[i].trim();
            if (radek === "") {
                continue;
            }

            const hodnoty = rozdelCsvRadek(radek);
            if (hodnoty.length !== 6) {
                preskoceno++;
                continue;
            }

            const id = parseInt(hodnoty[0].trim(), 10);
            const datum = hodnoty[1].trim();
            const typ = hodnoty[2].trim();
            const kategorie = hodnoty[3].trim();
            const popis = hodnoty[4].trim();
            const castka = upravCastku(hodnoty[5].trim());

            if (isNaN(id) || datum.length < 10 || (typ !== "prijem" && typ !== "vydaj") || kategorie === "" || popis === "" || castka === 0) {
                preskoceno++;
                continue;
            }

            const zaznam = {
                id: id,
                datum: datum,
                typ: typ,
                kategorie: kategorie,
                popis: popis,
                castka: castka
            };

            let indexExistujiciho = -1;
            for (let j = 0; j < transakce.length; j++) {
                if (transakce[j].id === id) {
                    indexExistujiciho = j;
                    break;
                }
            }

            if (indexExistujiciho !== -1) {
                if (prepsatVse === null) {
                    prepsatVse = confirm("Nalezeny záznamy se stejným ID. Přepsat existující záznamy?");
                }
                if (prepsatVse) {
                    transakce[indexExistujiciho] = zaznam;
                    prepsano++;
                } else {
                    preskoceno++;
                }
                continue;
            }

            transakce.push(zaznam);
            pridano++;
        }

        ulozData();
        vykresliTabulku();
        zobrazZpravu("Import hotový. Přidáno: " + pridano + ", přepsáno: " + prepsano + ", přeskočeno: " + preskoceno + ".", pridano === 0 && prepsano === 0);
        souborImport.value = "";
    };

    ctecka.readAsText(soubor, "UTF-8");
}

// zkontroluje kladne cislo, povoli jednu tecku nebo carku
function obsahujeCislo(text) {
    if (text === "") {
        return false;
    }
    let pocetCislic = 0;
    let pocetDesetinnych = 0;
    for (let i = 0; i < text.length; i++) {
        const znak = text.substring(i, i + 1);
        if (znak === "." || znak === ",") {
            pocetDesetinnych++;
            if (pocetDesetinnych > 1) {
                return false;
            }
        } else if (znak >= "0" && znak <= "9") {
            pocetCislic++;
        } else {
            return false;
        }
    }
    return pocetCislic > 0;
}

// zkontroluje, jestli jsou vsechny udaje vyplnene
function overFormular() {
    if (datumInput.value === "") {
        zobrazZpravu("Vyplň datum.", true);
        return false;
    }
    if (typInput.value === "") {
        zobrazZpravu("Vyber typ.", true);
        return false;
    }
    if (kategorieInput.value === "") {
        zobrazZpravu("Vyplň kategorii.", true);
        return false;
    }
    if (popisInput.value === "") {
        zobrazZpravu("Vyplň popis.", true);
        return false;
    }

    const castka = upravCastku(castkaInput.value);
    if (castkaInput.value === "" || !obsahujeCislo(castkaInput.value) || castka === 0) {
        zobrazZpravu("Částka musí být kladné číslo.", true);
        return false;
    }

    return true;
}

// prida novy zaznam nebo ulozi upravu
function odeslatFormular(udalost) {
    // formular bezne obnovi stranku, tomu zabranime (muhahahaha)
    udalost.preventDefault();

    if (!overFormular()) {
        return;
    }

    const castka = upravCastku(castkaInput.value);
    if (castka === 0) {
        zobrazZpravu("Částka musí být kladné číslo.", true);
        return;
    }

    let idZaznamu = Date.now();
    if (upravovaneId !== null) {
        idZaznamu = upravovaneId;
    }

    const zaznam = {
        id: idZaznamu,
        datum: datumInput.value,
        typ: typInput.value,
        kategorie: kategorieInput.value,
        popis: popisInput.value,
        castka: castka
    };

    if (upravovaneId !== null) {
        for (let i = 0; i < transakce.length; i++) {
            if (transakce[i].id === upravovaneId) {
                transakce[i] = zaznam;
                break;
            }
        }
        zobrazZpravu("Záznam byl upraven.");
        ukonciUpravu();
    } else {
        transakce.push(zaznam);
        zobrazZpravu("Záznam byl přidán.");
        formular.reset();
    }

    ulozData();
    vykresliTabulku();
}

function pridejKategorii(udalost) {
    udalost.preventDefault();

    const nazev = novaKategorieInput.value.trim();
    if (nazev === "") {
        zobrazZpravu("Vyplň název kategorie.", true);
        return;
    }

    for (let i = 0; i < kategorie.length; i++) {
        if (kategorie[i].toLowerCase() === nazev.toLowerCase()) {
            zobrazZpravu("Tato kategorie už existuje.", true);
            return;
        }
    }

    kategorie.push(nazev);
    ulozKategorie();
    vykresliKategorie(nazev);
    formularKategorie.reset();
    zobrazZpravu("Kategorie byla přidána.");
}

// zrusi upravu a vycisti formular
function zrusitUpravu() {
    ukonciUpravu();
    zobrazZpravu("Úprava byla zrušena.");
}

// zablokuje minus, e, plus a jine neplatne znaky
function zakazatNeplatneZnaky(udalost) {
    const klaves = udalost.key;
    if (klaves === "-" || klaves === "e" || klaves === "E" || klaves === "+") {
        udalost.preventDefault();
        zobrazZpravu("Částka musí být kladné číslo.", true);
        return;
    }
    if (klaves.length === 1 && klaves !== "." && klaves !== "," && (klaves < "0" || klaves > "9")) {
        udalost.preventDefault();
        zobrazZpravu("Částka musí být kladné číslo.", true);
    }
}

// zkontroluje text vlozeny z schranky
function overVlozenyText(udalost) {
    const vlozenyText = udalost.clipboardData.getData("text");
    if (!obsahujeCislo(vlozenyText)) {
        udalost.preventDefault();
        zobrazZpravu("Částka musí být kladné číslo.", true);
    }
}

function otevriImport() {
    souborImport.click();
}

formular.addEventListener("submit", odeslatFormular);
tlacitkoZrusit.addEventListener("click", zrusitUpravu);
castkaInput.addEventListener("keydown", zakazatNeplatneZnaky);
castkaInput.addEventListener("paste", overVlozenyText);
tlacitkoExport.addEventListener("click", exportujCsv);
tlacitkoImport.addEventListener("click", otevriImport);
souborImport.addEventListener("change", importujCsv);
hledatInput.addEventListener("input", vykresliTabulku);
filtrTyp.addEventListener("change", vykresliTabulku);
razeni.addEventListener("change", vykresliTabulku);
formularKategorie.addEventListener("submit", pridejKategorii);

nactiKategorie();
vykresliKategorie();
nactiData();
vykresliTabulku();
