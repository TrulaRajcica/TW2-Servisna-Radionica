# Servisna radionica

Projekt iz kolegija Tehnologije weba 2, ak. god. 2026./2027.
Bruno Bebek

Odabrao sam domenu servisne radionice. Glavni entitet su uređaji zaprimljeni
na popravak (`/devices`), uz njih idu klijenti, radni nalozi i usluge.

## Pokretanje

Treba Node.js 22.12 ili noviji.

Prvo poslužitelj. On dolazi uz materijale kolegija i nije dio ovog repozitorija.
U njegovoj mapi:

    npm install
    npm run dev

Radi na http://localhost:4300. Ako treba vratiti podatke u početno stanje,
`npm run reset`.

Zatim aplikacija, u korijenu ovog repozitorija:

    npm install
    npm run dev

Otvara se na http://localhost:5173.

### .env

Datoteka `.env` nije u repozitoriju. Napravite je prema `.env.example`,
sadržaj je jedan redak:

    VITE_API_URL=http://localhost:4300

Ako poslužitelj radi na drugim vratima, mijenja se samo ovo. Adresa se nigdje
ne nalazi upisana u kodu.

## Prijava

    goran.pavic@servis.hr
    lozinka123

To je račun djelatnika i smije mijenjati sve. Postoji i `test@servis.hr` s istom
lozinkom, to je obični korisnik.

Popis uređaja i detalji vide se i bez prijave. Unos, uređivanje i brisanje
traže prijavu.

## Zasloni

`/` samo preusmjerava na popis uređaja.

`/devices` je popis uređaja. Ima pretragu, sortiranje po svim stupcima u oba
smjera, stranicenje s izborom 10, 20 ili 50 zapisa i filtar po vrsti uređaja.

`/devices/:id` je detalj jednog uređaja. Unutar njega je ugniježđena ruta
`/devices/:id/work-orders` koja prikazuje njegove radne naloge, pa se vide
istodobno.

`/devices/new` i `/devices/:id/edit` su isti obrazac, jednom prazan, jednom
popunjen. Obje rute traže prijavu.

`/clients` je popis klijenata s pretragom i stranicenjem.

`/login` je prijava, a svaka nepostojeća adresa vodi na stranicu 404.

Sve rute rade i kad se adresa upiše ručno i kad se stranica osvježi.

## Kako je složeno

U `src/services` je sve što razgovara s poslužiteljem. `http.js` je jedino
mjesto koje zna adresu i koje šalje token, i jedino mjesto gdje se obrađuju
pogreške. Komponente nikad ne zovu axios izravno.

U `src/logic` su čiste funkcije: provjera unosa, dopušteni prijelazi statusa
radnog naloga i nazivi vrsta uređaja. Nijedna ne zna da React postoji.

U `src/store` je Redux, dva slicea - jedan za prijavu, jedan za uređaje.

U `src/hooks` su dva vlastita hooka. `useDebouncedValue` odgađa pretragu da se
zahtjev ne šalje na svako slovo, a `useApiResource` pokriva dohvat podataka sa
svim stanjima, jer se taj obrazac ponavljao na više zaslona.

U `src/components` su komponente koje se koriste na više mjesta, a u `src/pages`
zasloni.

## Ispunjenost ishoda

| Ishod | Zahtjev | Gdje |
|-------|---------|------|
| I1 | funkcionalna obrada, reduce | src/logic/deviceValidation.js:21 |
| I1 | funkcionalna obrada, filter | src/store/devicesSlice.js:51 |
| I1 | funkcionalna obrada, sort nad kopijom | src/pages/DeviceWorkOrders.jsx:8 |
| I1 | nepromjenjivost, spread | src/logic/deviceValidation.js:23 |
| I1 | nepromjenjivost, vrijednosti obrasca | src/pages/DeviceForm.jsx:64 |
| I1 | prvi vlastiti hook | src/hooks/useDebouncedValue.js:3 |
| I1 | prvi hook, druga upotreba | src/pages/ClientList.jsx:13 |
| I1 | drugi vlastiti hook | src/hooks/useApiResource.js:10 |
| I1 | drugi hook, druga upotreba | src/pages/DeviceWorkOrders.jsx:14 |
| I1 | čiste funkcije, prijelazi statusa | src/logic/workOrderStatus.js:32 |
| I2 | bazna adresa iz varijable okoline | src/services/http.js:4 |
| I2 | servisni sloj | src/services/http.js:64 |
| I2 | četiri REST glagola | src/services/http.js:64 |
| I2 | pet stanja zahtjeva | src/pages/DeviceList.jsx:137 |
| I2 | pogreška, poslužitelj nedostupan | src/services/http.js:30 |
| I2 | pogreška, status 401 | src/services/http.js:39 |
| I2 | pogreška, status 5xx | src/services/http.js:47 |
| I3 | rute i zajednički raspored | src/App.jsx:26 |
| I3 | parametrizirana ruta | src/App.jsx:41 |
| I3 | ugniježđena ruta | src/App.jsx:42 |
| I3 | nepostojeća adresa | src/App.jsx:54 |
| I3 | komponenta koja prima children | src/components/Layout.jsx:5 |
| I3 | key je identifikator, ne indeks | src/components/DeviceTable.jsx:27 |
| I3 | provjera unosa na klijentu | src/pages/DeviceForm.jsx:74 |
| I3 | pogreške poslužitelja uz polje | src/pages/DeviceForm.jsx:97 |
| I3 | zaštita od dvostruke predaje | src/pages/DeviceForm.jsx:72 |
| I3 | zaštićene rute | src/components/ProtectedRoute.jsx:15 |
| I3 | responzivnost na 375 px | src/index.css:344 |
| I4 | dva slicea | src/store/store.js:8 |
| I4 | asinkrone radnje kroz stanje | src/store/authSlice.js:4 |
| I4 | perzistencija prijave | src/store/authSlice.js:10 |
| I4 | istek tokena na jednom mjestu | src/services/http.js:39 |
| I4 | odgoda zahtjeva pri pretrazi | src/hooks/useDebouncedValue.js:7 |

## Upotreba jezičnih modela

Koristio sam Claude. Pomogao mi je oko postavljanja okruženja, objašnjavao mi
React i Redux dok sam radio, predlagao kod koji sam onda sam lijepio u projekt,
i pregledavao ono što sam napisao. Jednu grešku je tako i našao, poruka za
status 401 pisala je da je prijava istekla i kad je lozinka bila kriva.

Radio sam korak po korak i tražio objašnjenje svakog dijela prije nego ga
stavim u projekt.
