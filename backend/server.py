#!/usr/bin/env python3
"""
Tisza-Work Kft. (Szeged) — Bonafarm Munkaerő-kölcsönzési, Munkavédelmi Továbbképzési
és Mt.-konform Szerződéskötési Portál (Backend API + SQLite adatbázis + Statikus kiszolgáló).
"""

import csv
import io
import json
import os
import sqlite3
import urllib.parse
from datetime import datetime, date
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = ROOT_DIR / "frontend"
DATA_DIR = ROOT_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "tiszawork_bonafarm.db"

DEFAULT_LEGAL_CONFIG = {
    "agency_name": "Tisza-Work Munkaerő-kölcsönző és HR Szolgáltató Kft.",
    "agency_address": "6720 Szeged, Kárász utca 14. II. em. 3.",
    "agency_reg_no": "06-09-028471",
    "agency_tax_id": "27948126-2-06",
    "agency_csmkh_license": "CSM/01/04821-2/2023",
    "agency_ceo": "Dr. Kovács Ádám",
    "agency_hr_manager": "Nagy Eszter",
    "agency_osh_officer": "Szabó Gábor (munkavédelmi szakmérnök)",
    "agency_phone": "+36 62 555 410",
    "agency_email": "hr@tiszawork-szeged.hu",
    "client_group": "Bonafarm Csoport",
    "guaranteed_min_monthly_ft": 373200,
    "statutory_monthly_hours": 174,
    "hourly_wage_ft": 2145,
    "shift_allowance_pct": 30,
    "night_allowance_pct": 15,
    "sunday_allowance_pct": 50,
    "overtime_allowance_pct": 50,
    "probation_days": 90,
    "notice_period_days": 15,
    "max_leasing_years": 5,
    "equal_pay_day": 184,
    "effective_year": 2026
}

BONAFARM_SITES = [
    {
        "id": "pick-szeged",
        "company_name": "Pick Szeged Zrt. (Bonafarm Csoport)",
        "site_address": "6725 Szeged, Szabadkai út 18.",
        "tax_id": "10726881-2-44",
        "contact_person": "Tóth László üzemvezető",
        "hazards": "Hűtött üzemtér (0–4 °C), éles vágóeszközök, nedves csúszós padozat, gépi csomagolósorok, targoncás anyagmozgatás, szigorú HACCP/IFS élelmiszerbiztonsági zsiliprendszer.",
        "ppe_list": "S2/S3 csúszásmentes munkavédelmi bakancs, fehér élelmiszeripari munkaruha, egyszer használatos hajháló és szakállvédő, hőszigetelt mellény (hűtőtérben), vágásbiztos kesztyű (feldolgozó soron), hallásvédő."
    },
    {
        "id": "sole-mizo-szeged",
        "company_name": "Sole-Mizo Zrt. (Bonafarm Csoport)",
        "site_address": "6728 Szeged, Budapesti út 6.",
        "tax_id": "13407780-2-44",
        "contact_person": "Farkas Zoltán műszakvezető",
        "hazards": "Automatizált palackozó és töltősorok, CIP tisztító vegyszerek (lúg/sav zárt rendszerben), magas páratartalom, targoncás rakodótér, hűtőraktár.",
        "ppe_list": "S2 vízálló csúszásmentes védőcipő, élelmiszeripari köpeny/nadrág, hajháló, vegyszerálló kesztyű és védőszemüveg (tisztításnál), láthatósági mellény (logisztikai udvaron)."
    }
]


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS legal_config (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS workers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            worker_code TEXT UNIQUE NOT NULL,
            full_name TEXT NOT NULL,
            birth_name TEXT DEFAULT '',
            mother_name TEXT DEFAULT '',
            birth_place TEXT DEFAULT 'Szeged',
            birth_date TEXT DEFAULT '1996-05-14',
            address TEXT DEFAULT '',
            tax_id TEXT DEFAULT '',
            taj_number TEXT DEFAULT '',
            id_card_no TEXT DEFAULT '',
            bank_account TEXT DEFAULT '',
            phone TEXT DEFAULT '',
            email TEXT DEFAULT '',
            under_25 INTEGER DEFAULT 0,
            children_count INTEGER DEFAULT 0,
            site_id TEXT NOT NULL DEFAULT 'pick-szeged',
            job_title TEXT NOT NULL DEFAULT 'Élelmiszeripari gépkezelő',
            feor_code TEXT NOT NULL DEFAULT '8111',
            work_schedule TEXT NOT NULL DEFAULT 'Három műszakos, 40 óra/hét (3 havi munkaidőkeret)',
            start_date TEXT NOT NULL,
            end_date TEXT DEFAULT '',
            contract_type TEXT NOT NULL DEFAULT 'Határozatlan idejű (kölcsönzés céljából)',
            hourly_wage_ft INTEGER NOT NULL DEFAULT 2145,
            step1_info_ack INTEGER DEFAULT 0,
            step1_ack_at TEXT DEFAULT '',
            step2_osh_passed INTEGER DEFAULT 0,
            step2_osh_score INTEGER DEFAULT 0,
            step2_osh_total INTEGER DEFAULT 10,
            step2_passed_at TEXT DEFAULT '',
            step3_rules_ack INTEGER DEFAULT 0,
            step3_ack_at TEXT DEFAULT '',
            step4_contract_signed INTEGER DEFAULT 0,
            step4_signed_at TEXT DEFAULT '',
            worker_signature_data TEXT DEFAULT '',
            hr_approved INTEGER DEFAULT 0,
            hr_approved_at TEXT DEFAULT '',
            hr_approved_by TEXT DEFAULT '',
            hr_notes TEXT DEFAULT '',
            created_at TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            actor TEXT NOT NULL,
            worker_id INTEGER,
            action TEXT NOT NULL,
            details TEXT DEFAULT ''
        )
    """)

    # Seed config if empty
    for k, v in DEFAULT_LEGAL_CONFIG.items():
        cur.execute("INSERT OR IGNORE INTO legal_config (key, value) VALUES (?, ?)", (k, json.dumps(v, ensure_ascii=False)))

    # Seed realistic Szeged demo workers if empty
    cur.execute("SELECT COUNT(*) FROM workers")
    if cur.fetchone()[0] == 0:
        now = datetime.now().strftime("%Y-%m-%d %H:%M")
        today_str = date.today().isoformat()
        seed_workers = [
            (
                "TW-2026-001", "Szabó Bence", "Szabó Bence", "Kiss Mária", "Szeged", "1998-03-19",
                "6723 Szeged, Retek utca 21. III/8.", "8462910452", "114-829-301", "482910KA",
                "11773353-01248912-00000000", "+36 30 412 8891", "szabo.bence@example.hu",
                0, 0, "pick-szeged", "Élelmiszeripari gépkezelő (csomagolósor)", "8111",
                "Három műszakos, heti 40 óra (3 havi munkaidőkeret)", today_str, "",
                "Határozatlan idejű (kölcsönzés céljából)", 2145,
                1, now, 1, 10, 10, now, 1, now, 1, now, "",
                1, now, "Nagy Eszter (HR Menedzser)", "Minden vizsga és kötelező Mt. tájékoztatás rendben, munkába állhat a Pick Szeged Zrt. csomagolóüzemében.", now
            ),
            (
                "TW-2026-002", "Varga Eszter", "Varga Eszter", "Horváth Ilona", "Hódmezővásárhely", "2003-08-11",
                "6724 Szeged, Kossuth Lajos sgt. 48.", "8491029384", "126-441-902", "729104LB",
                "10402805-50526871-48501009", "+36 20 881 2204", "varga.eszter@example.hu",
                1, 0, "sole-mizo-szeged", "Minőségellenőrzési laborasszisztens", "3112",
                "Két műszakos, heti 40 óra (2 havi munkaidőkeret)", today_str, "",
                "Határozatlan idejű (kölcsönzés céljából)", 2145,
                1, now, 1, 9, 10, now, 1, now, 1, now, "",
                0, "", "", "25 év alatti SZJA-kedvezmény nyilatkozat ellenőrzendő, HR ellenjegyzésre vár.", now
            ),
            (
                "TW-2026-003", "Molnár Gábor", "Molnár Gábor", "Tóth Erzsébet", "Makó", "1989-11-04",
                "6726 Szeged, Fő fasor 72.", "8421094418", "098-312-774", "391028MC",
                "11600006-00000000-78214590", "+36 70 331 5509", "molnar.gabor@example.hu",
                0, 2, "pick-szeged", "Targoncavezető és hűtőházi logisztikus", "8425",
                "Három műszakos, heti 40 óra (3 havi munkaidőkeret)", today_str, "",
                "Határozatlan idejű (kölcsönzés céljából)", 2145,
                1, now, 0, 0, 10, "", 0, "", 0, "", "",
                0, "", "", "Munkavédelmi vizsga folyamatban (targoncás jogosítvány bemutatva).", now
            ),
            (
                "TW-2026-004", "Kovács Anna", "Kovács Anna", "Nagy Julianna", "Szeged", "1994-02-27",
                "6722 Szeged, Tisza Lajos krt. 64.", "8448120931", "109-654-118", "610492ND",
                "11735005-20419822-00000000", "+36 30 905 1142", "kovacs.anna@example.hu",
                0, 1, "sole-mizo-szeged", "Tejipari operátor (töltősor)", "8111",
                "Három műszakos, heti 40 óra (3 havi munkaidőkeret)", today_str, "",
                "Határozatlan idejű (kölcsönzés céljából)", 2145,
                0, "", 0, 0, 10, "", 0, "", 0, "", "",
                0, "", "", "Új belépő — első belépés és beléptetési modulok elvégzése esedékes.", now
            ),
        ]
        cur.executemany("""
            INSERT INTO workers (
                worker_code, full_name, birth_name, mother_name, birth_place, birth_date,
                address, tax_id, taj_number, id_card_no, bank_account, phone, email,
                under_25, children_count, site_id, job_title, feor_code, work_schedule,
                start_date, end_date, contract_type, hourly_wage_ft,
                step1_info_ack, step1_ack_at, step2_osh_passed, step2_osh_score, step2_osh_total, step2_passed_at,
                step3_rules_ack, step3_ack_at, step4_contract_signed, step4_signed_at, worker_signature_data,
                hr_approved, hr_approved_at, hr_approved_by, hr_notes, created_at
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, seed_workers)

        cur.execute("""
            INSERT INTO audit_log (timestamp, actor, worker_id, action, details)
            VALUES (?, ?, ?, ?, ?)
        """, (now, "Rendszer (Tisza-Work Kft.)", 1, "HR_APPROVED", "Szabó Bence teljes Mt. beléptetése és munkavédelmi oktatása jóváhagyva (Pick Szeged Zrt.)."))
        cur.execute("""
            INSERT INTO audit_log (timestamp, actor, worker_id, action, details)
            VALUES (?, ?, ?, ?, ?)
        """, (now, "Varga Eszter (Munkavállaló)", 2, "CONTRACT_SIGNED", "Kölcsönzési munkaszerződés beküldve HR ellenjegyzésre (Sole-Mizo Zrt.)."))

    conn.commit()
    conn.close()


def read_config(conn):
    rows = conn.execute("SELECT key, value FROM legal_config").fetchall()
    cfg = dict(DEFAULT_LEGAL_CONFIG)
    for r in rows:
        try:
            cfg[r["key"]] = json.loads(r["value"])
        except Exception:
            cfg[r["key"]] = r["value"]
    return cfg


def log_audit(conn, actor, worker_id, action, details=""):
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn.execute(
        "INSERT INTO audit_log (timestamp, actor, worker_id, action, details) VALUES (?, ?, ?, ?, ?)",
        (now, actor, worker_id, action, details)
    )


def row_to_dict(row):
    return dict(row) if row is not None else None


class PortalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(FRONTEND_DIR), **kwargs)

    def send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/bootstrap":
            conn = get_conn()
            cfg = read_config(conn)
            workers = [dict(r) for r in conn.execute("SELECT * FROM workers ORDER BY id DESC").fetchall()]
            logs = [dict(r) for r in conn.execute("SELECT * FROM audit_log ORDER BY id DESC LIMIT 40").fetchall()]
            conn.close()
            return self.send_json({
                "config": cfg,
                "sites": BONAFARM_SITES,
                "workers": workers,
                "audit_log": logs
            })

        if path == "/api/workers":
            conn = get_conn()
            workers = [dict(r) for r in conn.execute("SELECT * FROM workers ORDER BY id DESC").fetchall()]
            conn.close()
            return self.send_json({"workers": workers})

        if path.startswith("/api/workers/"):
            wid = path.split("/")[-1]
            if wid.isdigit():
                conn = get_conn()
                w = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (int(wid),)).fetchone())
                conn.close()
                if not w:
                    return self.send_json({"error": "Dolgozó nem található."}, 404)
                return self.send_json({"worker": w})

        if path == "/api/export/csv":
            conn = get_conn()
            workers = [dict(r) for r in conn.execute("SELECT * FROM workers ORDER BY id ASC").fetchall()]
            conn.close()
            buf = io.StringIO()
            writer = csv.writer(buf, delimiter=";")
            writer.writerow([
                "Azonosító", "Teljes név", "Adóazonosító", "TAJ", "Bonafarm telephely", "Munkakör", "FEOR",
                "Órabér (Ft bruttó)", "Kezdés", "25 év alatti", "Mt. Tájékoztató", "Munkavédelmi vizsga (%)",
                "Házirend elfogadva", "Szerződés aláírva", "HR jóváhagyva", "HR megjegyzés"
            ])
            for w in workers:
                pct = int(round((w["step2_osh_score"] / max(1, w["step2_osh_total"])) * 100)) if w["step2_osh_passed"] else 0
                writer.writerow([
                    w["worker_code"], w["full_name"], w["tax_id"], w["taj_number"], w["site_id"],
                    w["job_title"], w["feor_code"], w["hourly_wage_ft"], w["start_date"],
                    "Igen" if w["under_25"] else "Nem",
                    "Igen" if w["step1_info_ack"] else "Nem",
                    f"{pct}%" if w["step2_osh_passed"] else "Nincs",
                    "Igen" if w["step3_rules_ack"] else "Nem",
                    "Igen" if w["step4_contract_signed"] else "Nem",
                    "Igen" if w["hr_approved"] else "Folyamatban",
                    w["hr_notes"]
                ])
            csv_bytes = ("\ufeff" + buf.getvalue()).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="TiszaWork_Bonafarm_Beleptetes_2026.csv"')
            self.send_header("Content-Length", str(len(csv_bytes)))
            self.end_headers()
            self.wfile.write(csv_bytes)
            return

        if path == "/" or path == "":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        data = self.read_json_body()
        now = datetime.now().strftime("%Y-%m-%d %H:%M")

        if path == "/api/workers":
            conn = get_conn()
            cfg = read_config(conn)
            min_hourly = int(cfg["hourly_wage_ft"])
            requested_wage = int(data.get("hourly_wage_ft") or min_hourly)
            if requested_wage < min_hourly:
                conn.close()
                return self.send_json({
                    "error": f"Jogsértő bér! A kölcsönzött órabér nem lehet alacsonyabb a 2026-os garantált bérminimum arányos részénél ({min_hourly} Ft/óra bruttó)."
                }, 400)

            cur = conn.cursor()
            cur.execute("SELECT MAX(id) FROM workers")
            next_num = (cur.fetchone()[0] or 0) + 1
            worker_code = f"TW-2026-{next_num:03d}"

            full_name = (data.get("full_name") or "").strip()
            if not full_name:
                conn.close()
                return self.send_json({"error": "A munkavállaló teljes neve kötelező!"}, 400)

            cur.execute("""
                INSERT INTO workers (
                    worker_code, full_name, birth_name, mother_name, birth_place, birth_date,
                    address, tax_id, taj_number, id_card_no, bank_account, phone, email,
                    under_25, children_count, site_id, job_title, feor_code, work_schedule,
                    start_date, end_date, contract_type, hourly_wage_ft, hr_notes, created_at
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            """, (
                worker_code,
                full_name,
                data.get("birth_name") or full_name,
                data.get("mother_name") or "",
                data.get("birth_place") or "Szeged",
                data.get("birth_date") or "1995-01-01",
                data.get("address") or "",
                data.get("tax_id") or "",
                data.get("taj_number") or "",
                data.get("id_card_no") or "",
                data.get("bank_account") or "",
                data.get("phone") or "",
                data.get("email") or "",
                1 if data.get("under_25") else 0,
                int(data.get("children_count") or 0),
                data.get("site_id") or "pick-szeged",
                data.get("job_title") or "Élelmiszeripari gépkezelő",
                data.get("feor_code") or "8111",
                data.get("work_schedule") or "Három műszakos, heti 40 óra (3 havi munkaidőkeret)",
                data.get("start_date") or date.today().isoformat(),
                data.get("end_date") or "",
                data.get("contract_type") or "Határozatlan idejű (kölcsönzés céljából)",
                requested_wage,
                data.get("hr_notes") or "",
                now
            ))
            wid = cur.lastrowid
            log_audit(conn, data.get("actor") or "HR Menedzser", wid, "WORKER_CREATED",
                      f"{full_name} ({worker_code}) felvéve — {requested_wage} Ft/óra bruttó ({data.get('site_id')}).")
            conn.commit()
            worker = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (wid,)).fetchone())
            conn.close()
            return self.send_json({"worker": worker}, 201)

        if path.startswith("/api/workers/") and path.endswith("/step"):
            parts = path.strip("/").split("/")
            wid = int(parts[2])
            step = data.get("step")
            conn = get_conn()
            worker = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (wid,)).fetchone())
            if not worker:
                conn.close()
                return self.send_json({"error": "Dolgozó nem található."}, 404)

            if step == "profile":
                fields = ["full_name", "birth_name", "mother_name", "birth_place", "birth_date",
                          "address", "tax_id", "taj_number", "id_card_no", "bank_account", "phone", "email"]
                sets = []
                vals = []
                for f in fields:
                    if f in data:
                        sets.append(f"{f} = ?")
                        vals.append(data[f])
                if "under_25" in data:
                    sets.append("under_25 = ?")
                    vals.append(1 if data["under_25"] else 0)
                if "children_count" in data:
                    sets.append("children_count = ?")
                    vals.append(int(data["children_count"] or 0))
                if sets:
                    vals.append(wid)
                    conn.execute(f"UPDATE workers SET {', '.join(sets)} WHERE id = ?", vals)
                    log_audit(conn, worker["full_name"], wid, "PROFILE_UPDATED", "Személyes és adó/TB adatok frissítve.")

            elif step == "step1":
                conn.execute("UPDATE workers SET step1_info_ack = 1, step1_ack_at = ? WHERE id = ?", (now, wid))
                log_audit(conn, worker["full_name"], wid, "MT_INFO_ACK", "Mt. 46. § és Mt. 217. § munkáltatói tájékoztató elfogadva.")

            elif step == "step2":
                score = int(data.get("score") or 0)
                total = int(data.get("total") or 10)
                passed = 1 if (score * 100 >= total * 80) else 0
                conn.execute("""
                    UPDATE workers
                    SET step2_osh_passed = ?, step2_osh_score = ?, step2_osh_total = ?, step2_passed_at = ?
                    WHERE id = ?
                """, (passed, score, total, now if passed else "", wid))
                log_audit(conn, worker["full_name"], wid, "OSH_EXAM_PASSED" if passed else "OSH_EXAM_FAILED",
                          f"Munkavédelmi, tűzvédelmi és HACCP vizsga: {score}/{total} ({'SIKERES' if passed else 'SIKERTELEN'}).")

            elif step == "step3":
                conn.execute("UPDATE workers SET step3_rules_ack = 1, step3_ack_at = ? WHERE id = ?", (now, wid))
                log_audit(conn, worker["full_name"], wid, "RULES_ACK", "Munkavégzés szabályai és Bonafarm telephelyi házirend elfogadva.")

            elif step == "step4":
                if not (worker["step1_info_ack"] and worker["step2_osh_passed"] and worker["step3_rules_ack"]):
                    conn.close()
                    return self.send_json({"error": "A szerződés aláírásához előbb a 1–3. lépéseket (Mt. tájékoztató, munkavédelmi vizsga, házirend) kötelező teljesíteni!"}, 400)
                sig = data.get("signature_data") or ""
                conn.execute("""
                    UPDATE workers
                    SET step4_contract_signed = 1, step4_signed_at = ?, worker_signature_data = ?
                    WHERE id = ?
                """, (now, sig, wid))
                log_audit(conn, worker["full_name"], wid, "CONTRACT_SIGNED", "Kölcsönzési munkaszerződés aláírva és beküldve HR ellenjegyzésre.")

            conn.commit()
            updated = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (wid,)).fetchone())
            conn.close()
            return self.send_json({"worker": updated})

        if path.startswith("/api/workers/") and path.endswith("/hr"):
            parts = path.strip("/").split("/")
            wid = int(parts[2])
            conn = get_conn()
            cfg = read_config(conn)
            min_hourly = int(cfg["hourly_wage_ft"])
            worker = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (wid,)).fetchone())
            if not worker:
                conn.close()
                return self.send_json({"error": "Dolgozó nem található."}, 404)

            if "hourly_wage_ft" in data:
                wage = int(data["hourly_wage_ft"])
                if wage < min_hourly:
                    conn.close()
                    return self.send_json({"error": f"Az órabér nem lehet kevesebb, mint {min_hourly} Ft/óra bruttó (2026-os garantált bérminimum)!"}, 400)
                conn.execute("UPDATE workers SET hourly_wage_ft = ? WHERE id = ?", (wage, wid))

            for f in ["site_id", "job_title", "feor_code", "work_schedule", "start_date", "end_date", "contract_type", "hr_notes"]:
                if f in data:
                    conn.execute(f"UPDATE workers SET {f} = ? WHERE id = ?", (data[f], wid))

            if "hr_approved" in data:
                approved = 1 if data["hr_approved"] else 0
                if approved and not (worker["step1_info_ack"] and worker["step2_osh_passed"] and worker["step3_rules_ack"] and worker["step4_contract_signed"]):
                    conn.close()
                    return self.send_json({"error": "Csak az összes beléptetési lépést (1–4.) teljesítő dolgozó szerződése ellenjegyezhető!"}, 400)
                hr_name = data.get("hr_approved_by") or f"{cfg['agency_hr_manager']} (HR Menedzser)"
                conn.execute(
                    "UPDATE workers SET hr_approved = ?, hr_approved_at = ?, hr_approved_by = ? WHERE id = ?",
                    (approved, now if approved else "", hr_name if approved else "", wid)
                )
                log_audit(conn, hr_name, wid, "HR_APPROVED" if approved else "HR_REVOKED",
                          f"Kölcsönzési munkaszerződés és munkába állás {'ellenjegyezve / jóváhagyva' if approved else 'visszavonva'}.")

            conn.commit()
            updated = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (wid,)).fetchone())
            conn.close()
            return self.send_json({"worker": updated})

        if path == "/api/config":
            conn = get_conn()
            monthly = int(data.get("guaranteed_min_monthly_ft") or DEFAULT_LEGAL_CONFIG["guaranteed_min_monthly_ft"])
            hours = max(1, int(data.get("statutory_monthly_hours") or 174))
            hourly = int(round(monthly / hours))
            data["guaranteed_min_monthly_ft"] = monthly
            data["statutory_monthly_hours"] = hours
            data["hourly_wage_ft"] = hourly
            for k, v in data.items():
                if k in DEFAULT_LEGAL_CONFIG:
                    conn.execute("INSERT OR REPLACE INTO legal_config (key, value) VALUES (?, ?)", (k, json.dumps(v, ensure_ascii=False)))
            log_audit(conn, "HR Menedzser", None, "CONFIG_UPDATED",
                      f"Jogszabályi bérparaméterek frissítve: {monthly} Ft/hó -> {hourly} Ft/óra bruttó.")
            conn.commit()
            cfg = read_config(conn)
            conn.close()
            return self.send_json({"config": cfg})

        return self.send_json({"error": "Ismeretlen végpont"}, 404)

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path.startswith("/api/workers/"):
            wid = path.split("/")[-1]
            if wid.isdigit():
                conn = get_conn()
                w = row_to_dict(conn.execute("SELECT * FROM workers WHERE id = ?", (int(wid),)).fetchone())
                if w:
                    conn.execute("DELETE FROM workers WHERE id = ?", (int(wid),))
                    log_audit(conn, "HR Menedzser", int(wid), "WORKER_DELETED", f"{w['full_name']} ({w['worker_code']}) törölve.")
                    conn.commit()
                conn.close()
                return self.send_json({"deleted": True})
        return self.send_json({"error": "Nem található"}, 404)


def main():
    init_db()
    port = int(os.environ.get("PORT", "4200"))
    server = ThreadingHTTPServer(("127.0.0.1", port), PortalHandler)
    print(f"[Tisza-Work × Bonafarm Portál] Elindult: http://127.0.0.1:{port}/")
    server.serve_forever()


if __name__ == "__main__":
    main()
