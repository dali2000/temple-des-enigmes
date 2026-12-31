// Compteur de joueurs en ligne (version web seulement).
// Chaque page ouverte s'inscrit dans la base Firebase, puis s'efface quand elle se ferme.
// Rien ici ne bloque le jeu : sans réglages ou sans connexion, il se lance normalement.

// Réglages donnés par Firebase (pas secrets : ce sont les règles de la base qui la protègent)
const firebaseConfig = {
  apiKey: "AIzaSyBqaQ8XacIeQa4r2a6V1jb8zThJyFdyY50",
  databaseURL: "https://temple-enigmes-default-rtdb.firebaseio.com",
  projectId: "temple-enigmes"
};

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";

async function startCounter() {
  if (!firebaseConfig.databaseURL) return; // pas encore configuré

  const { initializeApp } = await import(SDK + "firebase-app.js");
  const { getDatabase, ref, push, set, onValue, onDisconnect, serverTimestamp } =
    await import(SDK + "firebase-database.js");

  const db = getDatabase(initializeApp(firebaseConfig));

  // Appelé à chaque connexion, y compris après une coupure de réseau ou une mise en veille
  onValue(ref(db, ".info/connected"), async (snapshot) => {
    if (snapshot.val() !== true) return;
    try {
      const me = push(ref(db, "online"));  // identifiant au hasard
      await onDisconnect(me).remove();     // d'abord : le serveur m'effacera quand je pars
      await set(me, serverTimestamp());    // ensuite : je m'inscris avec l'heure d'arrivée
    } catch (error) {
      console.warn("Compteur de joueurs :", error);
    }
  });
}

startCounter().catch((error) => console.warn("Compteur de joueurs :", error));
