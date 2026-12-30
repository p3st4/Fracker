// Adattárolás. Két háttér van, azonos felülettel:
//  - Firebase: közös adatok minden eszközön, belépéssel
//  - próbamód: localStorage, csak ezen az eszközön
//
// A módosítások műveletlistaként mennek a commit()-nak, ami egyben írja be őket:
//   { op: "set" | "update" | "delete", col, id, data }
import { firebaseConfig } from "./config.js";

export const NOW = Symbol("a szerver ideje");
export class Inc { constructor(by) { this.by = by; } }

// Verzióváltáskor az sw.js-ben is át kell írni.
const SDK = "https://www.gstatic.com/firebasejs/13.5.1";
const LOG_LIMIT = 200;
const COLLECTIONS = ["freezers", "items", "log", "members"];

const params = new URLSearchParams(location.search);
const emulator = location.hostname === "localhost" && params.has("emulator");

export const openStore = () =>
  emulator ? firebaseStore({ apiKey: "demo", projectId: "demo-fracker", authDomain: "localhost" })
  : firebaseConfig ? firebaseStore(firebaseConfig)
  : demoStore();

async function firebaseStore(config) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`),
  ]);
  const app = initializeApp(config);
  const auth = A.getAuth(app);
  auth.languageCode = "hu";
  const db = F.initializeFirestore(app, {
    localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }),
  });
  if (emulator) {
    A.connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    F.connectFirestoreEmulator(db, "localhost", 8080);
  }

  const convert = (data) => Object.fromEntries(Object.entries(data).map(([k, v]) =>
    [k, v === NOW ? F.serverTimestamp() : v instanceof Inc ? F.increment(v.by) : v]));

  return {
    demo: false,
    onUser: (cb) => A.onAuthStateChanged(auth, (u) =>
      cb(u && { email: u.email.toLowerCase(), name: u.displayName || u.email })),
    signIn: () => {
      const provider = new A.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      return A.signInWithPopup(auth, provider);
    },
    signOut: () => A.signOut(auth),
    newId: () => F.doc(F.collection(db, "items")).id,
    watch(onData, onError) {
      const stops = COLLECTIONS.map((col) => {
        const ref = F.collection(db, col);
        const q = col === "log" ? F.query(ref, F.orderBy("at", "desc"), F.limit(LOG_LIMIT)) : ref;
        return F.onSnapshot(q, (snap) => onData(col, snap.docs.map((d) => {
          const data = d.data({ serverTimestamps: "estimate" });
          if (data.at) data.at = data.at.toMillis();
          return { ...data, id: d.id };
        })), onError);
      });
      return () => stops.forEach((stop) => stop());
    },
    commit(ops) {
      const batch = F.writeBatch(db);
      for (const { op, col, id, data } of ops) {
        const ref = F.doc(db, col, id);
        if (op === "delete") batch.delete(ref);
        else batch[op](ref, convert(data));
      }
      return batch.commit();
    },
  };
}

function demoStore() {
  const KEY = "fracker-demo";
  const db = { freezers: {}, items: {}, log: {}, members: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  let listener = () => {};
  const list = (col) => {
    const rows = Object.entries(db[col]).map(([id, data]) => ({ ...data, id }));
    return col === "log" ? rows.sort((a, b) => b.at - a.at).slice(0, LOG_LIMIT) : rows;
  };
  const emit = () => COLLECTIONS.forEach((col) => listener(col, list(col)));
  return {
    demo: true,
    onUser: (cb) => cb({ email: "", name: "Én" }),
    signIn: async () => {},
    signOut: async () => {},
    newId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
    watch(onData) {
      listener = onData;
      emit();
      return () => { listener = () => {}; };
    },
    async commit(ops) {
      for (const { op, col, id, data } of ops) {
        if (op === "delete") { delete db[col][id]; continue; }
        const old = op === "update" ? db[col][id] : {};
        const next = { ...old };
        for (const [k, v] of Object.entries(data)) {
          next[k] = v === NOW ? Date.now() : v instanceof Inc ? old[k] + v.by : v;
        }
        db[col][id] = next;
      }
      localStorage.setItem(KEY, JSON.stringify(db));
      emit();
    },
  };
}
