// =====================================================================
// js/scripturi.js – tot codul JavaScript al site-ului (index + pagina1–3)
//
// Cum se leagă: în <head>, DUPĂ <link id="stil" ...>, în fiecare pagină:
//     <script src="js/scripturi.js"></script>
// iar în fiecare pagină: <body onload="initializeaza()">
//
// Secțiunile:
//   1. Stilul site-ului (stil1.css / stil2.css) – toate paginile
//   2. Culoarea de fundal a secțiunii principale – toate paginile
//   3. Fotografiile proprii alb-negru la mouseover – toate paginile
//   4. Pagina 1: ghidul de conectare SSH (convertit din TypeScript)
//   5. Pagina 2: paragrafe adăugate cu createElement (dublu clic pe tabel)
//      Pagina 3: de completat
//   6. initializeaza() – apelată la încărcarea fiecărei pagini
// =====================================================================


// ---------------------------------------------------------------------
// 1. Stilul site-ului
// ---------------------------------------------------------------------
const STIL1 = "css/stil1.css";
const STIL2 = "css/stil2.css";
const CHEIE_STIL = "proiect_stil";

// Butonul „Schimbă stilul”: schimbă atributul href al elementului <link id="stil">
function schimbaStilul() {
  let link = document.getElementById("stil");
  let nou = (link.getAttribute("href") === STIL1) ? STIL2 : STIL1;
  link.setAttribute("href", nou);
  localStorage.setItem(CHEIE_STIL, nou);
}

// Aplică stilul salvat. Rulează imediat ce se citește scriptul (din <head>, după <link>),
// deci pagina se afișează de la început cu ultimul stil ales.
function incarcaStilulSalvat() {
  let link = document.getElementById("stil");
  let salvat = localStorage.getItem(CHEIE_STIL);
  if (link && (salvat === STIL1 || salvat === STIL2)) {
    link.setAttribute("href", salvat);
  }
}
incarcaStilulSalvat();


// ---------------------------------------------------------------------
// 2. Culoarea de fundal a secțiunii principale (#main), alternativ
// ---------------------------------------------------------------------
let fundalAlternativ = false;

// Prima apăsare: fundal alb; a doua: revine la culoarea din stilul curent; și tot așa.
function schimbaFundalul() {
  let main = document.getElementById("main");
  fundalAlternativ = !fundalAlternativ;
  main.style.backgroundColor = fundalAlternativ ? "#ffffff" : "";
}


// ---------------------------------------------------------------------
// 3. Fotografiile proprii: alb-negru sub cursor, color la ieșire
//    În pagină: <img class="foto-proprie" src="img/foto-proprie-1.jpg" alt="..."
//                onmouseover="albNegru(this)" onmouseout="colorat(this)">
// ---------------------------------------------------------------------
function albNegru(imagine) {
  imagine.style.filter = "grayscale(100%)";
}

function colorat(imagine) {
  imagine.style.filter = "none";
}


// ---------------------------------------------------------------------
// 4. Pagina 1: ghidul de conectare SSH
//    Convertit din TypeScript (lib/ssh.ts, config/site.ts, scripts/clipboard.ts).
//    Validarea folosește doar bucle și funcții de text, fără expresii regulate.
// ---------------------------------------------------------------------

// Informații publice despre conexiune. Aici nu se scriu niciodată chei API,
// parole sau chei private.
const exemplu = { utilizator: "utilizator", gazda: "adresa-serverului", port: 22 };

const site = {
  nume: "Condor",
  ssh: { utilizator: "utilizator", gazda: "adresa-serverului", port: 22 }
};

const LITERE_MICI = "abcdefghijklmnopqrstuvwxyz";
const CIFRE = "0123456789";

// true dacă fiecare caracter din text se găsește în șirul „permise”
function numaiDin(text, permise) {
  for (let i = 0; i < text.length; i++) {
    if (permise.indexOf(text.charAt(i)) === -1) {
      return false;
    }
  }
  return true;
}

// Nume simplu de cont Unix: începe cu literă mică sau _, apoi litere mici, cifre, _ sau -
function utilizatorValid(utilizator) {
  if (utilizator.length === 0) {
    return false;
  }
  if (!numaiDin(utilizator.charAt(0), LITERE_MICI + "_")) {
    return false;
  }
  return numaiDin(utilizator, LITERE_MICI + CIFRE + "_-");
}

// O parte dintre puncte dintr-un nume DNS (de ex. „server” din „server.exemplu.ro”)
function etichetaValida(eticheta) {
  eticheta = eticheta.toLowerCase();
  if (eticheta.length < 1 || eticheta.length > 63) {
    return false;
  }
  if (eticheta.charAt(0) === "-" || eticheta.charAt(eticheta.length - 1) === "-") {
    return false;
  }
  return numaiDin(eticheta, LITERE_MICI + CIFRE + "-");
}

// Nume DNS sau adresă IPv4 (aceeași regulă: părți separate prin puncte)
function gazdaValida(gazda) {
  if (gazda.length === 0 || gazda.length > 253) {
    return false;
  }
  let etichete = gazda.split(".");
  for (let i = 0; i < etichete.length; i++) {
    if (!etichetaValida(etichete[i])) {
      return false;
    }
  }
  return true;
}

// Construiește comanda; datele nevalide nu ajung niciodată într-o comandă copiată.
function comandaSsh(utilizator, gazda, port) {
  if (!utilizatorValid(utilizator)) {
    throw new Error("Numele de utilizator SSH trebuie să fie un nume simplu de cont Unix.");
  }
  if (!gazdaValida(gazda)) {
    throw new Error("Gazda SSH trebuie să fie o adresă IPv4 sau un nume DNS.");
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Portul SSH trebuie să fie un număr întreg între 1 și 65535.");
  }
  let optiunePort = (port === 22) ? "" : "-p " + port + " ";
  return "ssh -t " + optiunePort + utilizator + "@" + gazda;
}

// True cât timp utilizatorul sau gazda sunt încă cele din exemplu.
// (În varianta TypeScript se compara și portul, dar 22 este un port real, obișnuit.)
function esteAdresaExemplu() {
  return site.ssh.utilizator === exemplu.utilizator || site.ssh.gazda === exemplu.gazda;
}

// Scrie comanda în pagină; o eroare de configurare apare ca mesaj în pagină, nu în alert.
function afiseazaGhidSsh() {
  let cod = document.getElementById("command-connect");
  if (!cod) {
    return; // pagina curentă nu are ghidul SSH
  }
  let eroare = document.getElementById("eroare-ssh");
  let nota = document.getElementById("nota-adresa");
  try {
    cod.textContent = comandaSsh(site.ssh.utilizator, site.ssh.gazda, site.ssh.port);
    eroare.textContent = "";
    nota.textContent = esteAdresaExemplu()
      ? "Înlocuiește exemplul cu numele de utilizator și serverul primite."
      : "";
  } catch (e) {
    cod.textContent = "";
    eroare.textContent = e.message;
  }
}

// Butonul „Copiază”: pune comanda în clipboard sau, dacă nu merge, o selectează.
let timerCopiere;

async function copiazaComanda() {
  let cod = document.getElementById("command-connect");
  let buton = document.getElementById("buton-copiere");
  let mesaj = document.getElementById("mesaj-copiere");
  clearTimeout(timerCopiere);
  try {
    await navigator.clipboard.writeText(cod.textContent);
    buton.textContent = "Copiat";
    mesaj.textContent = "Comanda SSH a fost copiată.";
  } catch (e) {
    buton.textContent = "Selectează și copiază";
    let zona = document.createRange();
    zona.selectNodeContents(cod);
    let selectie = window.getSelection();
    selectie.removeAllRanges();
    selectie.addRange(zona);
    mesaj.textContent = "Copierea automată nu este disponibilă. Selectează comanda și copiaz-o manual.";
  }
  timerCopiere = setTimeout(function () {
    buton.textContent = "Copiază";
  }, 2400);
}


// ---------------------------------------------------------------------
// 5. Pagina 2: paragrafe adăugate cu createElement
//    Evenimentul ales: dublu clic pe tabel (ondblclick în pagina2.html)
// ---------------------------------------------------------------------
function adaugaParagrafe() {
  // a doua oară nu se mai adaugă nimic: paragrafele există deja în pagină
  if (document.getElementById("paragraf-inainte")) {
    return;
  }
  let tabel = document.getElementById("tabel-ambarcatiuni");
  if (!tabel) {
    return;
  }

  let inainte = document.createElement("p");
  inainte.id = "paragraf-inainte";
  inainte.textContent = "Paragraf adăugat cu JS înaintea tabelului – Condorache Stefan Eugen";

  let dupa = document.createElement("p");
  dupa.id = "paragraf-dupa";
  dupa.textContent = "Paragraf adăugat cu JS după tabel – Condorache Stefan Eugen";

  // imediat înaintea tabelului și imediat după el
  tabel.parentNode.insertBefore(inainte, tabel);
  tabel.parentNode.insertBefore(dupa, tabel.nextSibling);
}


// ---------------------------------------------------------------------
// Pagina 3 – de completat
// ---------------------------------------------------------------------
// function ...  (aplicația cu date din pagina3.html)


// ---------------------------------------------------------------------
// 6. Apelată din <body onload="initializeaza()">
// ---------------------------------------------------------------------
function initializeaza() {
  afiseazaGhidSsh();
  // aici se adaugă inițializările pentru pagina 2 și pagina 3
}