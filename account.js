// Compte Google facultatif (version web seulement).
// Ce fichier s'occupe de la connexion et d'Internet ; le jeu (AccountSync.cs) réunit les progressions.
// Rien ici ne bloque le jeu : sans compte ou sans connexion, il marche comme avant.

// Mêmes réglages que dans counter.js, plus l'adresse de la fenêtre de connexion
const firebaseConfig = {
  apiKey: "AIzaSyBqaQ8XacIeQa4r2a6V1jb8zThJyFdyY50",
  authDomain: "temple-enigmes.firebaseapp.com",
  databaseURL: "https://temple-enigmes-default-rtdb.firebaseio.com",
  projectId: "temple-enigmes"
};
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const REMEMBER = "temple_account"; // ce navigateur a déjà un compte : on recharge Firebase au démarrage

// ---------- Textes : français, anglais, arabe (même ordre que GameLanguage) ----------

const TEXTS = [
  {
    title: "Mon compte", google: "Continuer avec Google", close: "Fermer", out: "Se déconnecter", del: "Supprimer mon compte",
    why: "Facultatif : connecte-toi pour retrouver ta progression sur tous tes appareils. Ton nom, ton e-mail et ta progression sont enregistrés chez Firebase (Google).",
    hello: "Connecté : ", wait: "Un instant...", saved: "Progression enregistrée dans ton compte.",
    offline: "Progression pas encore enregistrée dans ton compte. Vérifie ta connexion Internet.",
    noOut: "Déconnexion annulée : ta progression n'a pas pu être enregistrée. Réessaie.",
    blocked: "Le navigateur a bloqué la fenêtre de Google. Autorise-la, puis réessaie.",
    error: "La connexion n'a pas marché : ", sure: "Appuie encore pour tout supprimer",
    deleted: "Compte supprimé. Ta progression reste sur cet appareil."
  },
  {
    title: "My account", google: "Continue with Google", close: "Close", out: "Sign out", del: "Delete my account",
    why: "Optional: sign in to find your progress on all your devices. Your name, email and progress are stored with Firebase (Google).",
    hello: "Signed in: ", wait: "One moment...", saved: "Progress saved to your account.",
    offline: "Progress not saved to your account yet. Check your Internet connection.",
    noOut: "Sign-out cancelled: your progress could not be saved. Try again.",
    blocked: "The browser blocked the Google window. Allow it, then try again.",
    error: "Something went wrong: ", sure: "Press again to delete everything",
    deleted: "Account deleted. Your progress stays on this device."
  },
  {
    title: "حسابي", google: "المتابعة باستخدام Google", close: "إغلاق", out: "تسجيل الخروج", del: "حذف حسابي",
    why: "اختياري: سجل الدخول لتجد تقدمك على كل أجهزتك. يتم حفظ اسمك وبريدك الإلكتروني وتقدمك لدى Firebase (Google).",
    hello: "متصل: ", wait: "لحظة...", saved: "تم حفظ التقدم في حسابك.",
    offline: "لم يتم حفظ التقدم في حسابك بعد. تحقق من اتصالك بالإنترنت.",
    noOut: "ألغي تسجيل الخروج: تعذر حفظ تقدمك. حاول مرة أخرى.",
    blocked: "حظر المتصفح نافذة Google. اسمح بها ثم حاول مرة أخرى.",
    error: "حدث خطأ: ", sure: "اضغط مرة أخرى لحذف كل شيء",
    deleted: "تم حذف الحساب. يبقى تقدمك على هذا الجهاز."
  }
];
let text = TEXTS[0];

// ---------- Fenêtre du compte ----------

document.head.insertAdjacentHTML("beforeend", `<style>
  #account { position: fixed; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.7); }
  #account[hidden], #account [hidden] { display: none !important; }
  #account .box { width: 400px; max-width: 86vw; max-height: 92vh; overflow: auto; box-sizing: border-box; padding: 20px 26px;
                  text-align: center; line-height: 1.4; background: #2b1d14; border: 3px solid #e2b04e; border-radius: 14px; }
  #account h2 { margin: 0 0 10px; color: #e2b04e; }
  #account p { margin: 10px 0; overflow-wrap: anywhere; }
  #account button { display: block; width: 100%; margin: 10px 0 0; padding: 12px; font: inherit; cursor: pointer;
                    color: #f0d9a8; background: #59402b; border: 0; border-radius: 8px; }
  #account button:disabled { opacity: .5; cursor: default; }
  #account #acc-google { display: flex; align-items: center; justify-content: center; gap: 12px; color: #1f1f1f; background: #fff; }
  #account #acc-delete { padding: 8px; font-size: 14px; color: #ff9c8a; background: none; }
</style>`);

document.body.insertAdjacentHTML("beforeend", `<div id="account" hidden>
  <div class="box" role="dialog" aria-modal="true" aria-labelledby="acc-title">
    <h2 id="acc-title"></h2>
    <p id="acc-text"></p>
    <p id="acc-info" role="status"></p>
    <button id="acc-google">
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg><span id="acc-google-text"></span>
    </button>
    <button id="acc-out"></button>
    <button id="acc-close"></button>
    <button id="acc-delete"></button>
  </div>
</div>`);

const $ = (id) => document.getElementById("acc-" + id);
const overlay = document.getElementById("account");

let sdk = null;         // fonctions de Firebase, chargées seulement si on en a besoin
let auth = null;
let loadingAuth = null;
let user = null;
let busy = false;       // connexion, déconnexion ou suppression en cours
let deleteArmed = false; // il faut appuyer deux fois pour supprimer

function render() {
  overlay.dir = text === TEXTS[2] ? "rtl" : "ltr";
  $("title").textContent = text.title;
  $("text").textContent = user ? text.hello + (user.displayName || user.email || "") : text.why;
  $("google-text").textContent = text.google;
  $("out").textContent = text.out;
  $("close").textContent = text.close;
  $("delete").textContent = deleteArmed ? text.sure : text.del;
  $("google").hidden = !!user;
  $("out").hidden = $("delete").hidden = !user;
  $("google").disabled = !auth || busy;
  $("out").disabled = $("delete").disabled = busy;
}

function info(message) { $("info").textContent = message; }

// ---------- Connexion ----------

// La fenêtre de Google doit s'ouvrir juste après l'appui : Firebase est donc chargé avant, à l'ouverture
function loadAuth() {
  if (!loadingAuth) {
    loadingAuth = (async () => {
      const { initializeApp } = await import(SDK + "firebase-app.js");
      sdk = await import(SDK + "firebase-auth.js");
      auth = sdk.getAuth(initializeApp(firebaseConfig, "account")); // nom à part : le compteur a sa propre connexion
      sdk.onAuthStateChanged(auth, onUser);
      await auth.authStateReady();
    })().catch((error) => { loadingAuth = null; throw error; }); // on pourra réessayer
  }
  return loadingAuth;
}

function onUser(newUser) {
  user = newUser;
  deleteArmed = false;
  if (user) localStorage.setItem(REMEMBER, "1");
  else localStorage.removeItem(REMEMBER);
  tellGame("OnAccountChanged", user ? "1" : "0");
  render();
  if (user) sync().catch(() => {});
}

function tellGame(method, value) {
  if (!window.templeGame) return;
  if (value === undefined) window.templeGame.SendMessage("AccountSync", method);
  else window.templeGame.SendMessage("AccountSync", method, value);
}

function showError(error) {
  const code = error.code || error.message;
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") info("");
  else if (code === "auth/popup-blocked") info(text.blocked);
  else info(text.error + code);
}

// Bloque les boutons pendant une action
async function run(action) {
  if (busy) return;
  busy = true;
  render();
  try { await action(); } catch (error) { showError(error); }
  busy = false;
  render();
}

$("google").onclick = () => run(() => {
  info(text.wait);
  return sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
});

$("out").onclick = () => run(async () => {
  // La progression quitte cet appareil : elle doit d'abord être dans le compte
  info(text.wait);
  try { await sync(); } catch { info(text.noOut); return; }
  await sdk.signOut(auth);
  tellGame("OnSignedOut");
  info("");
});

$("delete").onclick = () => {
  if (!deleteArmed) { deleteArmed = true; render(); return; }
  run(async () => {
    deleteArmed = false;
    info(text.wait);
    // Google redemande au joueur de confirmer que c'est bien lui
    await sdk.reauthenticateWithPopup(user, new sdk.GoogleAuthProvider());
    if (syncing) await syncing.catch(() => {}); // sinon elle réécrirait la progression effacée
    deleting = true;
    try {
      await request(user, "DELETE");
      await sdk.deleteUser(user);
      tellGame("OnAccountDeleted");
      info(text.deleted);
    } finally { deleting = false; }
  });
};

$("close").onclick = () => {
  overlay.hidden = true;
  document.getElementById("game").focus();
};

// ---------- Progression ----------

let syncing = null;  // synchronisation en cours
let again = false;   // la progression a encore changé pendant ce temps
let deleting = false;
let merged = null;   // réponse du jeu

// Lit, écrit ou efface la progression du compte (adresse web de la base, sans connexion permanente)
async function request(owner, method, body) {
  const token = await owner.getIdToken();
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 10000);
  try {
    const url = `${firebaseConfig.databaseURL}/saves/${owner.uid}.json?auth=${token}`;
    const answer = await fetch(url, { method, body, signal: stop.signal });
    if (!answer.ok) throw new Error("HTTP " + answer.status);
    return await answer.json();
  } finally { clearTimeout(timer); }
}

async function syncOnce() {
  const owner = user;
  if (!owner) return;
  const cloud = await request(owner, "GET");
  if (user !== owner) return; // le compte a changé entre-temps

  // Le jeu réunit les deux progressions et répond tout de suite par receive()
  merged = null;
  tellGame("OnCloudProgress", owner.uid + "\n" + (cloud || ""));
  if (merged === null) throw new Error("game");
  await request(owner, "PUT", JSON.stringify(merged));
}

function sync() {
  if (!user || !window.templeGame || deleting) return Promise.resolve();
  if (syncing) { again = true; return syncing; }
  syncing = (async () => {
    try {
      do { again = false; await syncOnce(); } while (again);
      if (!busy || $("info").textContent === text.wait) info(text.saved);
    } catch (error) {
      console.warn("Compte :", error);
      info(text.offline);
      throw error;
    } finally { syncing = null; }
  })();
  return syncing;
}

window.addEventListener("online", () => sync().catch(() => {})); // Internet est revenu

// ---------- Appelées par le jeu et par la page ----------

window.TempleAccount = {
  // Le jeu est prêt : on retrouve le compte déjà connecté dans ce navigateur
  start() {
    if (user) onUser(user);
    else if (localStorage.getItem(REMEMBER)) loadAuth().catch((error) => console.warn("Compte :", error));
  },
  open(language) {
    text = TEXTS[language] || TEXTS[0];
    deleteArmed = false;
    info("");
    // En plein écran, le navigateur ne montre que le jeu : on en sort pour voir la fenêtre
    if (document.fullscreenElement && document.fullscreenElement !== document.documentElement) document.exitFullscreen();
    overlay.hidden = false;
    render();
    if (user) sync().catch(() => {});
    else loadAuth().then(render).catch(showError);
  },
  sync,
  receive(json) { merged = json; }
};

if (window.templeGame) window.TempleAccount.start(); // le jeu a démarré avant ce fichier
