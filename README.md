# Tisza-Work Kft. (Szeged) × Bonafarm Csoport — Vállalati Továbbképzési, Munkavédelmi & Mt. Szerződéskötési Portál

**Élő, böngészőből kipróbálható verzió (GitHub Pages):** https://ngdgabi.github.io/tisza-work-bonafarm-portal/

Teljes körű, magyar munkajogilag pontos (**2012. évi I. törvény — Mt.** + **1993. évi XCIII. törvény — Mvt.** + **2026-os garantált bérminimum**) vállalati továbbképzési, munkavédelmi/HACCP oktatási és elektronikus szerződéskötési portál egy feltételezett szegedi munkaerő-kölcsönző cég (**Tisza-Work Munkaerő-kölcsönző és HR Szolgáltató Kft.**) és a **Bonafarm Csoport** (Pick Szeged Zrt. & Sole-Mizo Zrt.) számára.

## Főbb funkciók

- **Dolgozói Frontend (5 lépéses irányított beléptetés):**
  1. **Mt. 46. § & Mt. 214–222. § Írásbeli Munkáltatói és Kikölcsönzési Tájékoztató** + interaktív **2026-os Garantált Bérminimum Bérkalkulátor** (`373 200 Ft/hó` / `174 óra` = **2 145 Ft/óra bruttó**, műszakpótlék +30%, vasárnapi pótlék +50%, túlóra +50%, 25 év alatti SZJA-kedvezmény).
  2. **Alapvető Munkavédelmi, Tűzvédelmi & Bonafarm HACCP/IFS Oktatás (Mvt. 55. §)** — 4 modul + **10 kérdéses interaktív vizsga (min. 80%)**.
  3. **Munkavégzés Szabályai & Bonafarm Telephelyi Házirend** (blokkolás, munkaközi szünetek, pihenőidő, táppénz, üzleti titok).
  4. **Kölcsönzési Munkaszerződés (Mt. 45. § & Mt. 216. §)** — HTML5 kézírásos aláírópaddal és beküldéssel HR ellenjegyzésre.
  5. **Hivatalos A4-es Nyomtatható Dokumentumcsomag (`@media print`):** mind az 5 egyedi munkajogi/munkavédelmi okirat + egykattintásos **Teljes Beléptetési Dosszié**.
- **HR Manager Backend (`hr@tiszawork-szeged.hu` / demó jelszó: `hr2026`):**
  - Valós idejű KPI Dashboard és szűrhető dolgozói pipeline (Pick Szeged Zrt. / Sole-Mizo Zrt.).
  - Szerződések HR ellenjegyzése, új belépők felvétele (kötelező 2 145 Ft/óra bérminimum-validációval a backendben).
  - **Csoportos Munkavédelmi Oktatási Napló (Mvt. 55. §)** hatósági ellenőrzésre nyomtatható formátumban.
  - **Bérszámfejtési CSV export** (`/api/export/csv`) és időbélyeges **Munkaügyi Audit Napló** (SQLite).

## Indítás

```bash
PORT=4200 python3 backend/server.py
```

Ezután nyisd meg a böngészőben: `http://127.0.0.1:4200/`
