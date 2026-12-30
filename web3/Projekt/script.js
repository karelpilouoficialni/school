// pole pro vsechny transakce
let transakce = [];

// id zaznamu, ktery zrovna upravujeme. null znamena novy zaznam.
let upravovaneId = null;

// ziskame formular a vstupni pole
const formular = document.getElementById("formularTransakce");
const datumInput = document.getElementById("datum");
const dokladInput = document.getElementById("doklad");
const cisloDokladuInput = document.getElementById("cisloDokladu");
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

// tajny kod pro panic button: ↑ ↑ ↓ ↓ ← → ← →
const KONAMI_KOD = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"];
let historieKlaves = [];

// vychozi kategorie pro prvni spusteni
const VYCHOZI_KATEGORIE = ["Jídlo", "Doprava", "Mzda", "Bydlení"];

let kategorie = VYCHOZI_KATEGORIE.slice();

// ceske nazvy druhu dokladu (hodnota v selectu -> text pro tabulku)
const NAZVY_DOKLADU = {
    "prijemka": "Příjemka",
    "vydejka": "Výdejka",
    "faktura-vydana": "Faktura vydaná",
    "faktura-prijata": "Faktura přijatá",
    "jiny-doklad": "Jiný doklad"
};

// overi, jestli je druh dokladu v povolenem seznamu
function jePlatnyDoklad(hodnota) {
    return Object.prototype.hasOwnProperty.call(NAZVY_DOKLADU, hodnota);
}

// neznamy nebo stary druh dokladu nahradime jiny-doklad
function upravDoklad(hodnota) {
    if (typeof hodnota === "string" && jePlatnyDoklad(hodnota)) {
        return hodnota;
    }
    return "jiny-doklad";
}

// nektere doklady patri jen k prijmu nebo jen k vydaji
function povinnyTypDokladu(doklad) {
    if (doklad === "prijemka" || doklad === "faktura-vydana") {
        return "prijem";
    }
    if (doklad === "vydejka" || doklad === "faktura-prijata") {
        return "vydaj";
    }
    return null;
}

// cesky nazev druhu dokladu, neznamy vrati "Jiný doklad"
function nazevDokladu(hodnota) {
    if (jePlatnyDoklad(hodnota)) {
        return NAZVY_DOKLADU[hodnota];
    }
    return "Jiný doklad";
}

// formatovani castky jako ceska mena, napr. 25 000,00 Kč
const formatCena = new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK"
});

// ulozi data do localstorage
function ulozData() {
    try {
        localStorage.setItem(KLIC, JSON.stringify(transakce));
    } catch (chyba) {
        console.error("Data se nepodařilo uložit.", chyba);
    }
}

// ulozi kategorie do localstorage
function ulozKategorie() {
    try {
        localStorage.setItem(KLIC_KATEGORIE, JSON.stringify(kategorie));
    } catch (chyba) {
        console.error("Kategorie se nepodařilo uložit.", chyba);
    }
}

// prevede castku na kladne cislo, 0 znamena neplatnou hodnotu
function upravCastku(hodnota) {
    const text = String(hodnota).trim();
    if (!obsahujeCislo(text)) {
        return 0;
    }
    const castka = Number(text.replace(",", "."));
    if (!isFinite(castka) || castka <= 0) {
        return 0;
    }
    return castka;
}

// naplni select kategorii a pripadne vybere zadanou hodnotu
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

// nacte kategorie z localstorage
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
                const polozka = transakce[i];
                if (polozka === null || typeof polozka !== "object") {
                    transakce.splice(i, 1);
                    i--;
                    continue;
                }
                const castka = upravCastku(polozka.castka);
                if (castka === 0) {
                    transakce.splice(i, 1);
                    i--;
                    continue;
                }
                polozka.castka = castka;
                polozka.doklad = upravDoklad(polozka.doklad);
                polozka.cisloDokladu = typeof polozka.cisloDokladu === "string" ? polozka.cisloDokladu : "";
                const cisloId = Number(polozka.id);
                polozka.id = isFinite(cisloId) && cisloId > 0 ? cisloId : Date.now() + i;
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

// vytvori unikatni id, aby se dva zaznamy nesdilely stejne id
function vytvorNoveId() {
    let noveId = Date.now();
    while (najdiTransakci(noveId) !== null) {
        noveId++;
    }
    return noveId;
}

// vyplni formular hodnotami zaznamu
function naplFormular(polozka) {
    datumInput.value = polozka.datum;
    dokladInput.value = upravDoklad(polozka.doklad);
    cisloDokladuInput.value = polozka.cisloDokladu || "";
    typInput.value = polozka.typ;
    vykresliKategorie(polozka.kategorie);
    popisInput.value = polozka.popis;
    castkaInput.value = polozka.castka;
}

// podle druhu dokladu predvyplni typ pohybu
function nastavTypPodleDokladu() {
    const povinnyTyp = povinnyTypDokladu(dokladInput.value);
    if (povinnyTyp !== null) {
        typInput.value = povinnyTyp;
    }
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
    tlacitkoOdeslat.textContent = "Zaúčtovat";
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

    if (upravovaneId === id) {
        ukonciUpravu();
    }

    ulozData();
    vykresliTabulku();
    zobrazZpravu("Záznam byl smazán.");
}

// zkontroluje tvar YYYY-MM-DD a jestli to datum skutecne existuje
function jePlatneDatum(datum) {
    if (typeof datum !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
        return false;
    }
    const casti = datum.split("-");
    const rok = Number(casti[0]);
    const mesic = Number(casti[1]);
    const den = Number(casti[2]);
    const test = new Date(rok, mesic - 1, den);
    return test.getFullYear() === rok && test.getMonth() === mesic - 1 && test.getDate() === den;
}

// prevede datum z yyyy-mm-dd na d. m. yyyy
function formatujDatum(datum) {
    if (!jePlatneDatum(datum)) {
        return "–";
    }
    const casti = datum.split("-");
    return Number(casti[2]) + ". " + Number(casti[1]) + ". " + Number(casti[0]);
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
            } else if (transakce[i].typ === "vydaj") {
                vydaje = vydaje + castka;
            }
        }
    }

    souhrnPrijmy.textContent = formatCena.format(prijmy);
    souhrnVydaje.textContent = formatCena.format(vydaje);
    souhrnBilance.textContent = formatCena.format(prijmy - vydaje);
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
        const dokladText = polozka.doklad ? nazevDokladu(polozka.doklad) : "";
        const cisloDokladuText = polozka.cisloDokladu || "";
        const kategorieText = polozka.kategorie || "";
        const popisText = polozka.popis || "";
        const textZaznamu = (datumText + " " + formatujDatum(polozka.datum) + " " + dokladText + " " + cisloDokladuText + " " + kategorieText + " " + popisText).toLowerCase();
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
        let castkaText = "−" + formatCena.format(castka);
        if (polozka.typ === "prijem") {
            castkaText = "+" + formatCena.format(castka);
        }

        let dokladText = "–";
        if (polozka.doklad) {
            dokladText = nazevDokladu(polozka.doklad);
            if (polozka.cisloDokladu) {
                dokladText = dokladText + " · " + polozka.cisloDokladu;
            }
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
            dokladText,
            typText,
            kategorieText,
            popisText,
            castkaText
        ];

        for (let j = 0; j < hodnoty.length; j++) {
            const bunka = radek.insertCell();
            bunka.textContent = hodnoty[j];
            if (j === 1) {
                bunka.className = "doklad";
            }
            if (j === 2) {
                bunka.className = "typ " + polozka.typ;
            }
            if (j === 5) {
                bunka.className = "castka " + polozka.typ;
            }
        }

        const bunkaAkce = radek.insertCell();
        bunkaAkce.className = "akce";
        const idProHtml = Number(polozka.id);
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

// upravi text pro csv, kdyz je potreba da ho do uvozovek
function upravTextProCsv(text) {
    const hodnota = String(text);
    if (hodnota.indexOf(";") !== -1 || hodnota.indexOf("\"") !== -1 || hodnota.indexOf("\n") !== -1) {
        return "\"" + hodnota.replace(/"/g, "\"\"") + "\"";
    }
    return hodnota;
}

// exportuje transakce do csv souboru
function exportujCsv() {
    // bom na zacatku pomuze excelu spravne otevrit utf-8
    let csv = "\uFEFFid;datum;doklad;cisloDokladu;typ;kategorie;popis;castka\n";

    for (let i = 0; i < transakce.length; i++) {
        const polozka = transakce[i];
        const radek = [
            polozka.id,
            upravTextProCsv(polozka.datum),
            upravTextProCsv(upravDoklad(polozka.doklad)),
            upravTextProCsv(polozka.cisloDokladu || ""),
            upravTextProCsv(polozka.typ),
            upravTextProCsv(polozka.kategorie),
            upravTextProCsv(polozka.popis),
            upravTextProCsv(polozka.castka)
        ];
        csv += radek.join(";") + "\n";
    }

    const soubor = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const odkaz = document.createElement("a");
    odkaz.href = URL.createObjectURL(soubor);
    odkaz.download = "zaznamy.csv";
    odkaz.click();
    URL.revokeObjectURL(odkaz.href);
    zobrazZpravu("CSV soubor byl exportován.");
}

// rozdeli radek csv podle stredniku, umi i uvozovky
function rozdelCsvRadek(radek) {
    const vysledek = [];
    let aktualni = "";
    let vUvozovkach = false;

    for (let i = 0; i < radek.length; i++) {
        const znak = radek[i];

        if (znak === "\"") {
            if (vUvozovkach && radek[i + 1] === "\"") {
                aktualni += "\"";
                i++;
            } else {
                vUvozovkach = !vUvozovkach;
            }
        } else if (znak === ";" && !vUvozovkach) {
            vysledek.push(aktualni);
            aktualni = "";
        } else {
            aktualni += znak;
        }
    }

    vysledek.push(aktualni);
    return vysledek;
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

        if (radky.length === 0 || radky[0].trim() === "") {
            zobrazZpravu("CSV soubor je prázdný.", true);
            souborImport.value = "";
            return;
        }

        const hlavicka = rozdelCsvRadek(radky[0].trim());
        const ocekavana = ["id", "datum", "doklad", "cisloDokladu", "typ", "kategorie", "popis", "castka"];
        const ocekavanaStara = ["id", "datum", "typ", "kategorie", "popis", "castka"];
        let maDoklad = true;

        let hlavickaOk = hlavicka.length === ocekavana.length;
        for (let i = 0; i < ocekavana.length && hlavickaOk; i++) {
            if (hlavicka[i] !== ocekavana[i]) {
                hlavickaOk = false;
            }
        }

        if (!hlavickaOk) {
            let staraOk = hlavicka.length === ocekavanaStara.length;
            for (let i = 0; i < ocekavanaStara.length && staraOk; i++) {
                if (hlavicka[i] !== ocekavanaStara[i]) {
                    staraOk = false;
                }
            }
            if (!staraOk) {
                zobrazZpravu("CSV má špatnou hlavičku.", true);
                souborImport.value = "";
                return;
            }
            maDoklad = false;
        }

        let pridano = 0;
        let preskoceno = 0;
        let prepsano = 0;
        let prepsatVse = null;

        for (let i = 1; i < radky.length; i++) {
            const radekText = radky[i].trim();
            if (radekText === "") {
                continue;
            }

            const casti = rozdelCsvRadek(radekText);
            const ocekavanyPocet = maDoklad ? 8 : 6;
            if (casti.length !== ocekavanyPocet) {
                preskoceno++;
                continue;
            }

            const idText = casti[0].trim();
            const id = /^\d+$/.test(idText) ? Number(idText) : NaN;
            const datum = casti[1].trim();
            const doklad = maDoklad ? casti[2].trim() : "jiny-doklad";
            const cisloDokladu = maDoklad ? casti[3].trim() : "";
            const typ = maDoklad ? casti[4].trim() : casti[2].trim();
            const nazevKategorie = maDoklad ? casti[5].trim() : casti[3].trim();
            const popis = maDoklad ? casti[6].trim() : casti[4].trim();
            const castkaText = (maDoklad ? casti[7] : casti[5]).trim();
            const castka = upravCastku(castkaText);

            if (isNaN(id) || !jePlatneDatum(datum) || (typ !== "prijem" && typ !== "vydaj") || nazevKategorie === "" || popis === "" || !obsahujeCislo(castkaText) || castka === 0) {
                preskoceno++;
                continue;
            }
            if (!jePlatnyDoklad(doklad) || (maDoklad && cisloDokladu === "")) {
                preskoceno++;
                continue;
            }
            const povinnyTyp = povinnyTypDokladu(doklad);
            if (povinnyTyp !== null && typ !== povinnyTyp) {
                preskoceno++;
                continue;
            }
            // stejny druh a cislo dokladu nesmi mit dva ruzne zaznamy
            if (cisloDokladu !== "") {
                let kolizeDokladu = false;
                for (let j = 0; j < transakce.length; j++) {
                    if (transakce[j].id !== id && transakce[j].doklad === doklad && transakce[j].cisloDokladu === cisloDokladu) {
                        kolizeDokladu = true;
                        break;
                    }
                }
                if (kolizeDokladu) {
                    preskoceno++;
                    continue;
                }
            }

            const zaznam = {
                id: id,
                datum: datum,
                doklad: doklad,
                cisloDokladu: cisloDokladu,
                typ: typ,
                kategorie: nazevKategorie,
                popis: popis,
                castka: castka
            };

            let indexExistujiciho = -1;
            for (let j = 0; j < transakce.length; j++) {
                if (transakce[j].id === zaznam.id) {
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

        if (pridano > 0 || prepsano > 0) {
            if (upravovaneId !== null) {
                ukonciUpravu();
            }
            ulozData();
            vykresliTabulku();
        }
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
    if (!jePlatneDatum(datumInput.value)) {
        zobrazZpravu("Vyplň platné datum.", true);
        return false;
    }
    if (!jePlatnyDoklad(dokladInput.value)) {
        zobrazZpravu("Vyber druh dokladu.", true);
        return false;
    }
    const cisloDokladu = cisloDokladuInput.value.trim();
    if (cisloDokladu === "") {
        zobrazZpravu("Vyplň číslo dokladu.", true);
        return false;
    }
    for (let i = 0; i < transakce.length; i++) {
        const polozka = transakce[i];
        if (polozka.doklad === dokladInput.value && polozka.cisloDokladu === cisloDokladu && polozka.id !== upravovaneId) {
            zobrazZpravu("Záznam s tímto číslem dokladu už existuje.", true);
            return false;
        }
    }
    if (typInput.value !== "prijem" && typInput.value !== "vydaj") {
        zobrazZpravu("Vyber typ pohybu.", true);
        return false;
    }
    const povinnyTyp = povinnyTypDokladu(dokladInput.value);
    if (povinnyTyp !== null && typInput.value !== povinnyTyp) {
        zobrazZpravu("Tento druh dokladu neodpovídá zvolenému typu pohybu.", true);
        return false;
    }
    if (kategorieInput.value.trim() === "") {
        zobrazZpravu("Vyplň kategorii.", true);
        return false;
    }
    if (popisInput.value.trim() === "") {
        zobrazZpravu("Vyplň popis.", true);
        return false;
    }

    const castka = upravCastku(castkaInput.value);
    if (!obsahujeCislo(castkaInput.value.trim()) || castka === 0) {
        zobrazZpravu("Částka musí být kladné číslo.", true);
        return false;
    }

    return true;
}

// prida novy zaznam nebo ulozi upravu
function odeslatFormular(udalost) {
    // formular by stranku obnovil, to nechceme
    udalost.preventDefault();

    if (!overFormular()) {
        return;
    }

    const castka = upravCastku(castkaInput.value);
    let idZaznamu = vytvorNoveId();
    if (upravovaneId !== null) {
        idZaznamu = upravovaneId;
    }

    const zaznam = {
        id: idZaznamu,
        datum: datumInput.value,
        doklad: upravDoklad(dokladInput.value),
        cisloDokladu: cisloDokladuInput.value.trim(),
        typ: typInput.value,
        kategorie: kategorieInput.value,
        popis: popisInput.value.trim(),
        castka: castka
    };

    if (upravovaneId !== null) {
        if (najdiTransakci(upravovaneId) === null) {
            ukonciUpravu();
            zobrazZpravu("Záznam už neexistuje, úprava byla zrušena.", true);
            return;
        }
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

// prida novou kategorii, pokud uz stejna neexistuje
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

// zjisti, jestli uzivatel pise do formulare; tam sipky neodchytavame
function jeVstupniPole(prvek) {
    if (!prvek || !prvek.tagName) {
        return false;
    }
    const nazev = prvek.tagName;
    return nazev === "INPUT" || nazev === "TEXTAREA" || nazev === "SELECT" || prvek.isContentEditable;
}

// panic button: po potvrzeni smaze vsechna data z localStorage
function spustPanicButton() {
    const potvrzeno = confirm("VAROVÁNÍ: Opravdu chceš smazat všechna lokálně uložená data? Tuto akci nelze vrátit.");
    if (!potvrzeno) {
        return;
    }

    try {
        localStorage.clear();
    } catch (chyba) {
        console.error("Data se nepodařilo smazat.", chyba);
        zobrazZpravu("Data se nepodařilo smazat.", true);
        return;
    }

    transakce = [];
    kategorie = VYCHOZI_KATEGORIE.slice();
    upravovaneId = null;

    formular.reset();
    formularKategorie.reset();
    tlacitkoOdeslat.textContent = "Zaúčtovat";
    tlacitkoZrusit.hidden = true;
    hledatInput.value = "";
    filtrTyp.value = "vse";
    razeni.value = "datum-desc";

    vykresliKategorie();
    vykresliTabulku();
    zobrazZpravu("Všechna lokálně uložená data byla smazána.");
}

// hlida stisknuti tajneho kodu
function sledujPanicButton(udalost) {
    if (jeVstupniPole(udalost.target)) {
        return;
    }

    historieKlaves.push(udalost.key);
    if (historieKlaves.length > KONAMI_KOD.length) {
        historieKlaves.shift();
    }

    if (historieKlaves.join("|") === KONAMI_KOD.join("|")) {
        historieKlaves = [];
        spustPanicButton();
    }
}

// otevre dialog pro vyber csv souboru
function otevriImport() {
    souborImport.click();
}

formular.addEventListener("submit", odeslatFormular);
dokladInput.addEventListener("change", nastavTypPodleDokladu);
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
document.addEventListener("keydown", sledujPanicButton);

nactiKategorie();
vykresliKategorie();
nactiData();
vykresliTabulku();
