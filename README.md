# Servisna radionica - klijentska aplikacija

Jednostranična aplikacija u Reactu nad zadanim REST API-jem, izrađena za kolegij
**Tehnologije weba 2** (ak. god. 2026./2027.).

Autor: Bruno Bebek

Odabrana domena: **Servisna radionica**, glavni entitet `/devices`
(uređaji zaprimljeni na popravak, njihovi klijenti, radni nalozi i usluge).

---

## Pokretanje

Potreban je Node.js 22.12 ili noviji.

### 1. Poslužitelj

Poslužitelj se objavljuje uz materijale kolegija i pokreće se zasebno.
U mapi `servisna-radionica`:

```bash
npm install
npm run dev
```

Radi na `http://localhost:4300`. Naredba `npm run reset` vraća podatke u početno stanje.

### 2. Klijentska aplikacija

U korijenu ovog repozitorija:

```bash
npm install
npm run dev
```

Otvara se na `http://localhost:5173`.

### 3. Datoteka `.env`

Datoteka `.env` nije u repozitoriju. Napravite je u korijenu projekta prema
predlošku `.env.example`:

```
VITE_API_URL=http://localhost:4300
```

Ako poslužitelj radi na drugim vratima, promijenite samo ovu vrijednost -
adresa se nigdje ne nalazi upisana u kodu.

### Provjera prije predaje

```bash
npm ci
npm run build
npm run preview
```

---

## Račun za prijavu

```
goran.pavic@servis.hr
lozinka123
```

Uloga `staff`, smije mijenjati sve zapise.

Dostupan je i račun običnog korisnika `test@servis.hr` s istom lozinkom.
Čitanje podataka moguće je i bez prijave; unos, uređivanje i brisanje traže prijavu.

---

## Zasloni i rute

| Ruta | Zaslon | Napomena |
|---|---|---|
| `/` | - | preusmjerava na `/devices` |
| `/devices` | Popis uređaja | pretraga, sortiranje, stranicenje, filtar po vrsti |
| `/devices/new` | Obrazac za novi uređaj | zaštićeno |
| `/devices/:id` | Detalj uređaja | parametrizirana ruta |
| `/devices/:id/work-orders` | Radni nalozi uređaja | **ugniježđena** ruta unutar detalja |
| `/devices/:id/edit` | Obrazac za uređivanje | zaštićeno |
| `/clients` | Popis klijenata | pretraga i stranicenje |
| `/login` | Prijava | |
| `*` | Stranica 404 | obrada nepostojeće adrese |

Sve rute rade pri izravnom upisu u adresnu traku i pri osvježavanju stranice.

---

## Struktura projekta

```
src/
├── components/   TextField, SelectField, DeviceTable, Pagination,
│                 Layout, ProtectedRoute, ConfirmDialog
├── hooks/        useDebouncedValue, useApiResource
├── logic/        deviceTypes, workOrderStatus, deviceValidation
├── pages/        DeviceList, DeviceDetail, DeviceWorkOrders, DeviceForm,
│                 ClientList, Login, NotFound
├── services/     http, devices, clients, workOrders, auth
└── store/        store, authSlice, devicesSlice
```

---

## Tablica ispunjenosti ishoda

### I1 - Funkcionalno programiranje i modularnost

| Zahtjev | Gdje |
|---|---|
| Funkcionalna obrada - `reduce` nad pravilima provjere | `src/logic/deviceValidation.js:21` |
| Funkcionalna obrada - `filter` pri brisanju iz stanja | `src/store/devicesSlice.js:51` |
| Funkcionalna obrada - `sort` nad kopijom polja | `src/pages/DeviceWorkOrders.jsx:8` |
| Nepromjenjivost - novi objekt spread operatorom | `src/logic/deviceValidation.js:23` |
| Nepromjenjivost - novi objekt vrijednosti obrasca | `src/pages/DeviceForm.jsx:64` |
| Modularna struktura | mape `components`, `hooks`, `logic`, `pages`, `services`, `store` |
| Vlastiti hook 1 - odgoda vrijednosti | `src/hooks/useDebouncedValue.js:3` |
| Hook 1 upotrijebljen na dva mjesta | `src/pages/DeviceList.jsx`, `src/pages/ClientList.jsx` |
| Vlastiti hook 2 - dohvat resursa sa stanjima | `src/hooks/useApiResource.js:10` |
| Hook 2 upotrijebljen na tri mjesta | `DeviceDetail.jsx`, `DeviceWorkOrders.jsx`, `ClientList.jsx` |
| Čiste funkcije - dopušteni prijelazi statusa | `src/logic/workOrderStatus.js:32` |
| Čiste funkcije - provjera unosa | `src/logic/deviceValidation.js:21` |

### I2 - Moderni standardi, DOM i integracija s API-jem

| Zahtjev | Gdje |
|---|---|
| Moderni JavaScript (`const`/`let`, arrow funkcije, destrukturiranje, moduli) | cijeli `src/`, nijedan `var` |
| Servisni sloj - nijedan `fetch`/`axios` u komponenti | `src/services/http.js` |
| Bazna adresa iz varijable okoline | `src/services/http.js:4` |
| Četiri REST glagola (GET, POST, PUT, DELETE) | `src/services/http.js:64` |
| Pet stanja zahtjeva na zaslonu | `src/pages/DeviceList.jsx:137` |
| Obrada pogrešaka - poslužitelj nedostupan | `src/services/http.js:30` |
| Obrada pogrešaka - status 401 | `src/services/http.js:39` |
| Obrada pogrešaka - status 5xx | `src/services/http.js:47` |

### I3 - Jednostranična aplikacija temeljena na komponentama

| Zahtjev | Gdje |
|---|---|
| Devet ruta sa zajedničkim rasporedom | `src/App.jsx` |
| Parametrizirana ruta `/devices/:id` | `src/App.jsx:41` |
| Ugniježđena ruta `work-orders` | `src/App.jsx:42` |
| Obrada nepostojeće adrese | `src/App.jsx:54` |
| Sedam vlastitih komponenata s propsima | `src/components/` |
| Komponenta koja prima `children` | `src/components/Layout.jsx:5` |
| `key` je identifikator zapisa, ne indeks | `src/components/DeviceTable.jsx` |
| Obrazac s provjerom unosa na klijentu | `src/pages/DeviceForm.jsx:74` |
| Prikaz pogrešaka poslužitelja uz polje | `src/pages/DeviceForm.jsx:97` |
| Zaštita od dvostruke predaje | `src/pages/DeviceForm.jsx:72` |
| Zaštićene rute | `src/components/ProtectedRoute.jsx` |
| Povratak na traženu adresu nakon prijave | `src/components/ProtectedRoute.jsx:15` |
| Responzivnost na 375 px (tablica u kartice) | `src/index.css:344` |
| Svako polje obrasca ima povezanu oznaku | `src/components/TextField.jsx`, `SelectField.jsx` |

### I4 - Upravljanje podacima na klijentu

| Zahtjev | Gdje |
|---|---|
| Redux Toolkit s dva slicea | `src/store/store.js:8` |
| Asinkrone radnje s praćenjem tijeka | `src/store/authSlice.js:4` |
| Perzistencija prijave preko osvježavanja | `src/store/authSlice.js:10` |
| Istek tokena obrađen na jednom mjestu | `src/services/http.js:39` |
| Mehanizam - odgoda zahtjeva pri pretrazi | `src/hooks/useDebouncedValue.js:7` |
| Jedan izvor istine - podaci samo u storeu | `src/pages/DeviceList.jsx` |

---

## Upotreba jezičnih modela

Pri izradi projekta korišten je Claude (Anthropic), i to za:

- postavljanje razvojnog okruženja i rješavanje problema s alatima
- objašnjavanje React i Redux koncepata tijekom rada
- predlaganje koda koji sam zatim pregledavao, lijepio u projekt i prilagođavao
- pregled koda i uočavanje grešaka (npr. poruka za status 401 koja nije odgovarala kontekstu)
- postavljanje CSS dizajna

Kod je nastajao korak po korak, uz objašnjenje svakog dijela prije nego je ušao u projekt.
