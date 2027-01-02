# Fracker

Közös nyilvántartás arról, hogy melyik fagyasztóban mi van, mióta és mennyi. Böngészőben fut telefonon, tableten és gépen, és a kezdőképernyőre is kitehető.

- több fagyasztó, keresés ékezet nélkül is, a legrégebbi tétel van elöl
- lejárati dátum tételenként: alapból egy év, 30 nappal előtte és lejárat után az app figyelmeztet
- világos, sötét vagy az eszközt követő téma
- ikon minden tételhez a neve alapján, kézzel is átállítható
- betétel, részleges vagy teljes kivétel, áthelyezés
- napló: mi, mikor, mennyi, ki tette be vagy vette ki
- azonnali szinkron az eszközök között, és már használt eszközön internet nélkül is működik
- csak a felvett Google-fiókok férnek hozzá

Amíg a `config.js`-ben nincs Firebase-beállítás, az app **próbamódban** fut: az adatok csak az adott eszközön vannak meg.

## Beüzemelés

### 1. GitHub Pages

A repo **Settings → Pages** oldalán: *Source: Deploy from a branch*, *Branch: main*, mappa: */ (root)*. Az app címe: <https://p3st4.github.io/Fracker/>

### 2. Firebase projekt

A [Firebase Console](https://console.firebase.google.com/)-ban:

1. Hozz létre egy projektet az ingyenes *Spark* csomaggal. Google Analytics nem kell.
2. **Authentication → Sign-in method**: engedélyezd a **Google** szolgáltatót.
3. **Authentication → Settings → Authorized domains**: add hozzá: `p3st4.github.io`
4. **Firestore Database**: hozz létre egy adatbázist *production mode*-ban, európai régióban.
5. **Firestore → Rules**: másold be a [`firestore.rules`](firestore.rules) teljes tartalmát, majd *Publish*.
6. **Firestore → Data**: hozz létre egy `members` nevű gyűjteményt. A dokumentum azonosítója (*Document ID*) a saját Google-címed legyen **csupa kisbetűvel**, és kapjon egy `by` nevű, szöveges mezőt, például `console` értékkel.
7. **Project settings → Your apps**: adj hozzá egy webes appot, és a kapott `firebaseConfig` értékeit írd be a [`config.js`](config.js) fájlba. Ezek nem titkosak, a hozzáférést a szabályok védik.

Ezután lépj be az appban, és a **Beállítások → Családtag hozzáadása** gombbal vedd fel a többieket. Az e-mail-címek csak az adatbázisban vannak, ebben a nyilvános repóban nem.

### 3. Kezdőképernyőre

- iPhone, iPad: Safari → Megosztás → *Főképernyőhöz adás*
- Android: Chrome → menü → *Hozzáadás a kezdőképernyőhöz*

## Fejlesztés

Nincs build lépés és nincs függőség.

```bash
npm start   # http://localhost:5173
npm test
```

A `http://localhost:5173/?emulator` cím a helyi Firebase-emulátorhoz csatlakozik (`firebase emulators:start --project demo-fracker`).

| Fájl | Szerepe |
| --- | --- |
| `app.js` | felület |
| `store.js` | adattárolás (Firebase vagy próbamód) |
| `model.js` | tiszta függvények, tesztelve |
| `food.js` | ikonok és a hozzájuk tartozó szavak |
| `glyphs.js` | az ikonok rajzai, generált fájl |
| `theme.js` | világos és sötét téma |
| `sw.js` | offline indulás |
| `firestore.rules` | hozzáférési szabályok |

A Firebase SDK verziója a `store.js`-ben és az `sw.js`-ben is szerepel, együtt kell frissíteni.

Az ikonok forrása:

- [Font Awesome Free](https://fontawesome.com) (CC BY 4.0)
- [game-icons.net](https://game-icons.net), Lorc, Delapouite és mások (CC BY 3.0)
- [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), Microsoft (MIT)
- [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0)
- [MingCute](https://github.com/Richard9394/MingCute) (Apache 2.0)
- [Griddy Icons](https://icon-sets.iconify.design/griddy-icons/) (MIT)
- a disznóborda saját rajz
