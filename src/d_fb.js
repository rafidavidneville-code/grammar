/* Firebase web config. The Verb Atlas shares one account with the Tanach Reader and the Zmanim site
   (Firebase project accounts-for-ai-websites). It is reached over Firebase's REST API, so only the API key
   and the project ID are needed. These values are public by design; access to data is controlled by the
   Firestore security rules in firestore.rules. */
window.FIREBASE_CONFIG = window.FIREBASE_CONFIG || {
  apiKey: "AIzaSyD45BCoobOYMp7_lvHB3DSCWC0ZDpcusXc",
  projectId: "accounts-for-ai-websites"
};
/* The Verb Atlas's own, older project. It is only read, to bring a person's progress over to the shared account. */
window.OLD_FIREBASE_CONFIG = window.OLD_FIREBASE_CONFIG || {
  apiKey: "AIzaSyD2VZIkkq_Hoc_qmf-G_xW6bQG5TAoslbc",
  projectId: "verb-atlas-9d820"
};
