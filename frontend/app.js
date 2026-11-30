// ============================================================================
// Tisza-Work Kft. (Szeged) × Bonafarm Csoport
// Hybrid Backend Adapter:
//  - Lokális Python/SQLite szerver (/api/...) ha elérhető
//  - Beépített localStorage Demo Backend GitHub Pages élő kipróbáláshoz!
// ============================================================================

const LocalDemoBackend = (() => {
  const STORAGE_KEY = "tiszawork_bonafarm_demo_v2";

  const DEFAULT_CONFIG = {
    agency_name: "Tisza-Work Munkaerő-kölcsönző és HR Szolgáltató Kft.",
    agency_address: "6720 Szeged, Kárász utca 14. II. em. 3.",
    agency_reg_no: "06-09-028471",
    agency_tax_id: "27948126-2-06",
    agency_csmkh_license: "CSM/01/04821-2/2023",
    agency_ceo: "Dr. Kovács Ádám",
    agency_hr_manager: "Nagy Eszter",
    agency_osh_officer: "Szabó Gábor (munkavédelmi szakmérnök)",
    agency_phone: "+36 62 555 410",
    agency_email: "hr@tiszawork-szeged.hu",
    client_group: "Bonafarm Csoport",
    guaranteed_min_monthly_ft: 373200,
    statutory_monthly_hours: 174,
    hourly_wage_ft: 2145,
    shift_allowance_pct: 30,
    night_allowance_pct: 15,
    sunday_allowance_pct: 50,
    overtime_allowance_pct: 50,
    probation_days: 90,
    notice_period_days: 15,
    max_leasing_years: 5,
    equal_pay_day: 184,
    effective_year: 2026
  };

  const DEFAULT_SITES = [
    {
      id: "pick-szeged",
      company_name: "Pick Szeged Zrt. (Bonafarm Csoport)",
      site_address: "6725 Szeged, Szabadkai út 18.",
      tax_id: "10726881-2-44",
      contact_person: "Tóth László üzemvezető",
      hazards: "Hűtött üzemtér (0–4 °C), éles vágóeszközök, nedves csúszós padozat, gépi csomagolósorok, targoncás anyagmozgatás, szigorú HACCP/IFS élelmiszerbiztonsági zsiliprendszer.",
      ppe_list: "S2/S3 csúszásmentes munkavédelmi bakancs, fehér élelmiszeripari munkaruha, egyszer használatos hajháló és szakállvédő, hőszigetelt mellény (hűtőtérben), vágásbiztos kesztyű (feldolgozó soron), hallásvédő."
    },
    {
      id: "sole-mizo-szeged",
      company_name: "Sole-Mizo Zrt. (Bonafarm Csoport)",
      site_address: "6728 Szeged, Budapesti út 6.",
      tax_id: "13407780-2-44",
      contact_person: "Farkas Zoltán műszakvezető",
      hazards: "Automatizált palackozó és töltősorok, CIP tisztító vegyszerek (lúg/sav zárt rendszerben), magas páratartalom, targoncás rakodótér, hűtőraktár.",
      ppe_list: "S2 vízálló csúszásmentes védőcipő, élelmiszeripari köpeny/nadrág, hajháló, vegyszerálló kesztyű és védőszemüveg (tisztításnál), láthatósági mellény (logisztikai udvaron)."
    }
  ];

  function nowStr() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function seedDB() {
    const now = nowStr();
    const today = todayStr();
    return {
      config: { ...DEFAULT_CONFIG },
      sites: DEFAULT_SITES,
      nextId: 5,
      workers: [
        {
          id: 4, worker_code: "TW-2026-004", full_name: "Kovács Anna", birth_name: "Kovács Anna",
          mother_name: "Nagy Julianna", birth_place: "Szeged", birth_date: "1994-02-27",
          address: "6722 Szeged, Tisza Lajos krt. 64.", tax_id: "8448120931", taj_number: "109-654-118",
          id_card_no: "610492ND", bank_account: "11735005-20419822-00000000", phone: "+36 30 905 1142",
          email: "kovacs.anna@example.hu", under_25: 0, children_count: 1, site_id: "sole-mizo-szeged",
          job_title: "Tejipari operátor (töltősor)", feor_code: "8111",
          work_schedule: "Három műszakos, heti 40 óra (3 havi munkaidőkeret)", start_date: today, end_date: "",
          contract_type: "Határozatlan idejű (kölcsönzés céljából)", hourly_wage_ft: 2145,
          step1_info_ack: 0, step1_ack_at: "", step2_osh_passed: 0, step2_osh_score: 0, step2_osh_total: 10,
          step2_passed_at: "", step3_rules_ack: 0, step3_ack_at: "", step4_contract_signed: 0, step4_signed_at: "",
          worker_signature_data: "", hr_approved: 0, hr_approved_at: "", hr_approved_by: "",
          hr_notes: "Új belépő — első belépés és beléptetési modulok elvégzése esedékes.", created_at: now
        },
        {
          id: 3, worker_code: "TW-2026-003", full_name: "Molnár Gábor", birth_name: "Molnár Gábor",
          mother_name: "Tóth Erzsébet", birth_place: "Makó", birth_date: "1989-11-04",
          address: "6726 Szeged, Fő fasor 72.", tax_id: "8421094418", taj_number: "098-312-774",
          id_card_no: "391028MC", bank_account: "11600006-00000000-78214590", phone: "+36 70 331 5509",
          email: "molnar.gabor@example.hu", under_25: 0, children_count: 2, site_id: "pick-szeged",
          job_title: "Targoncavezető és hűtőházi logisztikus", feor_code: "8425",
          work_schedule: "Három műszakos, heti 40 óra (3 havi munkaidőkeret)", start_date: today, end_date: "",
          contract_type: "Határozatlan idejű (kölcsönzés céljából)", hourly_wage_ft: 2145,
          step1_info_ack: 1, step1_ack_at: now, step2_osh_passed: 0, step2_osh_score: 0, step2_osh_total: 10,
          step2_passed_at: "", step3_rules_ack: 0, step3_ack_at: "", step4_contract_signed: 0, step4_signed_at: "",
          worker_signature_data: "", hr_approved: 0, hr_approved_at: "", hr_approved_by: "",
          hr_notes: "Munkavédelmi vizsga folyamatban (targoncás jogosítvány bemutatva).", created_at: now
        },
        {
          id: 2, worker_code: "TW-2026-002", full_name: "Varga Eszter", birth_name: "Varga Eszter",
          mother_name: "Horváth Ilona", birth_place: "Hódmezővásárhely", birth_date: "2003-08-11",
          address: "6724 Szeged, Kossuth Lajos sgt. 48.", tax_id: "8491029384", taj_number: "126-441-902",
          id_card_no: "729104LB", bank_account: "10402805-50526871-48501009", phone: "+36 20 881 2204",
          email: "varga.eszter@example.hu", under_25: 1, children_count: 0, site_id: "sole-mizo-szeged",
          job_title: "Minőségellenőrzési laborasszisztens", feor_code: "3112",
          work_schedule: "Két műszakos, heti 40 óra (2 havi munkaidőkeret)", start_date: today, end_date: "",
          contract_type: "Határozatlan idejű (kölcsönzés céljából)", hourly_wage_ft: 2145,
          step1_info_ack: 1, step1_ack_at: now, step2_osh_passed: 1, step2_osh_score: 9, step2_osh_total: 10,
          step2_passed_at: now, step3_rules_ack: 1, step3_ack_at: now, step4_contract_signed: 1, step4_signed_at: now,
          worker_signature_data: "", hr_approved: 0, hr_approved_at: "", hr_approved_by: "",
          hr_notes: "25 év alatti SZJA-kedvezmény nyilatkozat ellenőrzendő, HR ellenjegyzésre vár.", created_at: now
        },
        {
          id: 1, worker_code: "TW-2026-001", full_name: "Szabó Bence", birth_name: "Szabó Bence",
          mother_name: "Kiss Mária", birth_place: "Szeged", birth_date: "1998-03-19",
          address: "6723 Szeged, Retek utca 21. III/8.", tax_id: "8462910452", taj_number: "114-829-301",
          id_card_no: "482910KA", bank_account: "11773353-01248912-00000000", phone: "+36 30 412 8891",
          email: "szabo.bence@example.hu", under_25: 0, children_count: 0, site_id: "pick-szeged",
          job_title: "Élelmiszeripari gépkezelő (csomagolósor)", feor_code: "8111",
          work_schedule: "Három műszakos, heti 40 óra (3 havi munkaidőkeret)", start_date: today, end_date: "",
          contract_type: "Határozatlan idejű (kölcsönzés céljából)", hourly_wage_ft: 2145,
          step1_info_ack: 1, step1_ack_at: now, step2_osh_passed: 1, step2_osh_score: 10, step2_osh_total: 10,
          step2_passed_at: now, step3_rules_ack: 1, step3_ack_at: now, step4_contract_signed: 1, step4_signed_at: now,
          worker_signature_data: "", hr_approved: 1, hr_approved_at: now, hr_approved_by: "Nagy Eszter (HR Menedzser)",
          hr_notes: "Minden vizsga és kötelező Mt. tájékoztatás rendben, munkába állhat a Pick Szeged Zrt. csomagolóüzemében.", created_at: now
        }
      ],
      audit_log: [
        { id: 2, timestamp: now, actor: "Varga Eszter (Munkavállaló)", worker_id: 2, action: "CONTRACT_SIGNED", details: "Kölcsönzési munkaszerződés beküldve HR ellenjegyzésre (Sole-Mizo Zrt.)." },
        { id: 1, timestamp: now, actor: "Rendszer (Tisza-Work Kft.)", worker_id: 1, action: "HR_APPROVED", details: "Szabó Bence teljes Mt. beléptetése és munkavédelmi oktatása jóváhagyva (Pick Szeged Zrt.)." }
      ]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const fresh = seedDB();
    save(fresh);
    return fresh;
  }

  function save(db) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (_) {}
  }

  function pushAudit(db, actor, workerId, action, details) {
    db.audit_log.unshift({
      id: Date.now(),
      timestamp: nowStr(),
      actor,
      worker_id: workerId,
      action,
      details
    });
    if (db.audit_log.length > 50) db.audit_log = db.audit_log.slice(0, 50);
  }

  function reset() {
    const fresh = seedDB();
    save(fresh);
    return fresh;
  }

  function handle(method, path, body = {}) {
    const db = load();
    const now = nowStr();

    if (method === "GET" && path === "/api/bootstrap") {
      return { ok: true, status: 200, data: { config: db.config, sites: db.sites, workers: db.workers, audit_log: db.audit_log } };
    }

    if (method === "POST" && path === "/api/workers") {
      const minH = Number(db.config.hourly_wage_ft);
      const wage = Number(body.hourly_wage_ft || minH);
      if (wage < minH) {
        return { ok: false, status: 400, data: { error: `Jogsértő bér! A kölcsönzött órabér nem lehet alacsonyabb a 2026-os garantált bérminimum arányos részénél (${minH} Ft/óra bruttó).` } };
      }
      const name = String(body.full_name || "").trim();
      if (!name) return { ok: false, status: 400, data: { error: "A munkavállaló teljes neve kötelező!" } };
      const id = db.nextId++;
      const code = `TW-2026-${String(id).padStart(3, "0")}`;
      const w = {
        id, worker_code: code, full_name: name, birth_name: body.birth_name || name,
        mother_name: body.mother_name || "", birth_place: body.birth_place || "Szeged",
        birth_date: body.birth_date || "1995-01-01", address: body.address || "",
        tax_id: body.tax_id || "", taj_number: body.taj_number || "", id_card_no: body.id_card_no || "",
        bank_account: body.bank_account || "", phone: body.phone || "", email: body.email || "",
        under_25: body.under_25 ? 1 : 0, children_count: Number(body.children_count || 0),
        site_id: body.site_id || "pick-szeged", job_title: body.job_title || "Élelmiszeripari gépkezelő",
        feor_code: body.feor_code || "8111", work_schedule: body.work_schedule || "Három műszakos, heti 40 óra (3 havi munkaidőkeret)",
        start_date: body.start_date || todayStr(), end_date: body.end_date || "",
        contract_type: body.contract_type || "Határozatlan idejű (kölcsönzés céljából)",
        hourly_wage_ft: wage, step1_info_ack: 0, step1_ack_at: "", step2_osh_passed: 0,
        step2_osh_score: 0, step2_osh_total: 10, step2_passed_at: "", step3_rules_ack: 0, step3_ack_at: "",
        step4_contract_signed: 0, step4_signed_at: "", worker_signature_data: "",
        hr_approved: 0, hr_approved_at: "", hr_approved_by: "", hr_notes: body.hr_notes || "", created_at: now
      };
      db.workers.unshift(w);
      pushAudit(db, body.actor || "HR Menedzser", id, "WORKER_CREATED", `${name} (${code}) felvéve — ${wage} Ft/óra bruttó.`);
      save(db);
      return { ok: true, status: 201, data: { worker: w } };
    }

    const stepMatch = path.match(/^\/api\/workers\/(\d+)\/step$/);
    if (method === "POST" && stepMatch) {
      const wid = Number(stepMatch[1]);
      const w = db.workers.find(x => x.id === wid);
      if (!w) return { ok: false, status: 404, data: { error: "Dolgozó nem található." } };
      if (body.step === "profile") {
        ["full_name","birth_name","mother_name","birth_place","birth_date","address","tax_id","taj_number","id_card_no","bank_account","phone","email"].forEach(k => {
          if (k in body) w[k] = body[k];
        });
        if ("under_25" in body) w.under_25 = body.under_25 ? 1 : 0;
        if ("children_count" in body) w.children_count = Number(body.children_count || 0);
        pushAudit(db, w.full_name, wid, "PROFILE_UPDATED", "Személyes és adó/TB adatok frissítve.");
      } else if (body.step === "step1") {
        w.step1_info_ack = 1; w.step1_ack_at = now;
        pushAudit(db, w.full_name, wid, "MT_INFO_ACK", "Mt. 46. § és Mt. 217. § munkáltatói tájékoztató elfogadva.");
      } else if (body.step === "step2") {
        const sc = Number(body.score || 0), tot = Number(body.total || 10);
        w.step2_osh_score = sc; w.step2_osh_total = tot;
        w.step2_osh_passed = (sc * 100 >= tot * 80) ? 1 : 0;
        w.step2_passed_at = w.step2_osh_passed ? now : "";
        pushAudit(db, w.full_name, wid, w.step2_osh_passed ? "OSH_EXAM_PASSED" : "OSH_EXAM_FAILED", `Munkavédelmi & HACCP vizsga: ${sc}/${tot}.`);
      } else if (body.step === "step3") {
        w.step3_rules_ack = 1; w.step3_ack_at = now;
        pushAudit(db, w.full_name, wid, "RULES_ACK", "Munkavégzés szabályai és Bonafarm telephelyi házirend elfogadva.");
      } else if (body.step === "step4") {
        if (!(w.step1_info_ack && w.step2_osh_passed && w.step3_rules_ack)) {
          return { ok: false, status: 400, data: { error: "Előbb az 1–3. lépéseket (Mt. tájékoztató, munkavédelmi vizsga, házirend) kötelező teljesíteni!" } };
        }
        w.step4_contract_signed = 1; w.step4_signed_at = now;
        w.worker_signature_data = body.signature_data || "";
        pushAudit(db, w.full_name, wid, "CONTRACT_SIGNED", "Kölcsönzési munkaszerződés aláírva és beküldve HR ellenjegyzésre.");
      }
      save(db);
      return { ok: true, status: 200, data: { worker: w } };
    }

    const hrMatch = path.match(/^\/api\/workers\/(\d+)\/hr$/);
    if (method === "POST" && hrMatch) {
      const wid = Number(hrMatch[1]);
      const w = db.workers.find(x => x.id === wid);
      if (!w) return { ok: false, status: 404, data: { error: "Dolgozó nem található." } };
      if ("hr_approved" in body) {
        const approve = body.hr_approved ? 1 : 0;
        if (approve && !(w.step1_info_ack && w.step2_osh_passed && w.step3_rules_ack && w.step4_contract_signed)) {
          return { ok: false, status: 400, data: { error: "Csak az 1–4. lépéseket teljesítő dolgozó szerződése ellenjegyezhető!" } };
        }
        const hrName = body.hr_approved_by || `${db.config.agency_hr_manager} (HR Menedzser)`;
        w.hr_approved = approve;
        w.hr_approved_at = approve ? now : "";
        w.hr_approved_by = approve ? hrName : "";
        pushAudit(db, hrName, wid, approve ? "HR_APPROVED" : "HR_REVOKED", approve ? "Munkaszerződés HR által ellenjegyezve." : "Jóváhagyás visszavonva.");
      }
      save(db);
      return { ok: true, status: 200, data: { worker: w } };
    }

    const delMatch = path.match(/^\/api\/workers\/(\d+)$/);
    if (method === "DELETE" && delMatch) {
      const wid = Number(delMatch[1]);
      const w = db.workers.find(x => x.id === wid);
      db.workers = db.workers.filter(x => x.id !== wid);
      if (w) pushAudit(db, "HR Menedzser", wid, "WORKER_DELETED", `${w.full_name} (${w.worker_code}) törölve.`);
      save(db);
      return { ok: true, status: 200, data: { deleted: true } };
    }

    if (method === "POST" && path === "/api/config") {
      const monthly = Number(body.guaranteed_min_monthly_ft || db.config.guaranteed_min_monthly_ft);
      const hours = Math.max(1, Number(body.statutory_monthly_hours || 174));
      const hourly = Math.round(monthly / hours);
      Object.assign(db.config, body, { guaranteed_min_monthly_ft: monthly, statutory_monthly_hours: hours, hourly_wage_ft: hourly });
      pushAudit(db, "HR Menedzser", null, "CONFIG_UPDATED", `Jogszabályi bérparaméterek frissítve: ${monthly} Ft/hó → ${hourly} Ft/óra bruttó.`);
      save(db);
      return { ok: true, status: 200, data: { config: db.config } };
    }

    return { ok: false, status: 404, data: { error: "Ismeretlen művelet" } };
  }

  return { handle, reset };
})();

// ============================================================================
// Tisza-Work Kft. (Szeged) × Bonafarm Csoport — Fő SPA
// ============================================================================

const App = {
  state: {
    backendMode: "detecting", // "server" | "local"
    role: "worker", // "worker" | "hr"
    hrAuthed: false,
    config: null,
    sites: [],
    workers: [],
    auditLog: [],
    activeWorkerId: null,
    workerStep: 1, // 1..5
    hrFilterSite: "all",
    hrSearch: "",
    quizAnswers: {},
    quizResult: null,
    calcHours: 174,
    calcShiftHours: 58,
    calcSundayHours: 8,
    calcOvertimeHours: 0
  },

  async api(method, path, payload = null) {
    if (this.state.backendMode === "local") {
      return LocalDemoBackend.handle(method, path, payload || {});
    }
    try {
      const opts = { method, headers: {} };
      if (payload !== null) {
        opts.headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(payload);
      }
      const res = await fetch(path, opts);
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) throw new Error("NOT_JSON_API");
      const data = await res.json();
      this.state.backendMode = "server";
      return { ok: res.ok, status: res.status, data };
    } catch (_) {
      this.state.backendMode = "local";
      return LocalDemoBackend.handle(method, path, payload || {});
    }
  },

  async init() {
    await this.refreshData();
    if (!this.state.activeWorkerId && this.state.workers.length) {
      const inProgress = this.state.workers.find(w => !w.hr_approved);
      this.state.activeWorkerId = (inProgress || this.state.workers[0]).id;
    }
    this.render();
  },

  async refreshData() {
    const res = await this.api("GET", "/api/bootstrap");
    const data = res.data;
    this.state.config = data.config;
    this.state.sites = data.sites;
    this.state.workers = data.workers;
    this.state.auditLog = data.audit_log;
    const pill = document.getElementById("topWagePill");
    if (pill && data.config) {
      const modeTag = this.state.backendMode === "local" ? " • GitHub Live Demó" : " • SQLite Szerver";
      pill.textContent = `${data.config.effective_year} Garantált bérminimum: ${Number(data.config.hourly_wage_ft).toLocaleString("hu-HU")} Ft/óra bruttó${modeTag}`;
    }
  },

  toast(msg, isError = false) {
    const el = document.getElementById("toastBox");
    el.textContent = msg;
    el.style.background = isError ? "#b91c1c" : "#0e2742";
    el.style.display = "block";
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { el.style.display = "none"; }, 3800);
  },

  switchRole(role) {
    this.state.role = role;
    document.getElementById("btnRoleWorker").classList.toggle("active", role === "worker");
    document.getElementById("btnRoleHr").classList.toggle("active", role === "hr");
    this.render();
  },

  getActiveWorker() {
    return this.state.workers.find(w => w.id === Number(this.state.activeWorkerId)) || this.state.workers[0] || null;
  },

  getSite(siteId) {
    return this.state.sites.find(s => s.id === siteId) || this.state.sites[0];
  },

  render() {
    const root = document.getElementById("appRoot");
    if (!this.state.config) {
      root.innerHTML = `<div class="card">Adatok betöltése...</div>`;
      return;
    }
    if (this.state.role === "worker") {
      root.innerHTML = this.renderWorkerPortal();
      if (this.state.workerStep === 4) {
        this.initSignatureCanvas();
      }
    } else {
      root.innerHTML = this.state.hrAuthed ? this.renderHrBackend() : this.renderHrLogin();
    }
  },

  // ==========================================================================
  // 1. DOLGOZÓI FRONTEND
  // ==========================================================================
  renderWorkerPortal() {
    const w = this.getActiveWorker();
    const cfg = this.state.config;
    if (!w) {
      return `
        <div class="card">
          <h2 class="card-title">Nincs még regisztrált munkavállaló</h2>
          <p>Lépjen át a HR Manager Backend felületre, vagy kattintson az új belépő rögzítésére.</p>
          <button class="btn btn-green" onclick="App.openNewWorkerModal()">➕ Új belépő regisztrációja</button>
        </div>`;
    }

    const site = this.getSite(w.site_id);
    const doneSteps = [w.step1_info_ack, w.step2_osh_passed, w.step3_rules_ack, w.step4_contract_signed].filter(Boolean).length;
    const pct = Math.round((doneSteps / 4) * 100);

    const workerOptions = this.state.workers.map(item => {
      const st = item.hr_approved ? "✓ Aktív" : (item.step4_contract_signed ? "⏳ HR jóváhagyásra vár" : "📝 Beléptetés alatt");
      return `<option value="${item.id}" ${item.id === w.id ? "selected" : ""}>${item.full_name} (${item.worker_code}) — ${st}</option>`;
    }).join("");

    let statusBadge = `<span class="badge badge-gold">📝 Beléptetés folyamatban (${pct}%)</span>`;
    if (w.hr_approved) {
      statusBadge = `<span class="badge badge-green">✓ HR által ellenjegyezve — Munkába állhat (${site.company_name})</span>`;
    } else if (w.step4_contract_signed) {
      statusBadge = `<span class="badge badge-navy">⏳ Szerződés beküldve — HR ellenjegyzésre vár</span>`;
    }

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">👷 Munkavállalói Beléptetési &amp; Továbbképzési Portál</h2>
            <div style="font-size:13px; color:var(--muted); margin-top:2px;">
              Kölcsönbeadó: <strong>${cfg.agency_name}</strong> (CSMKH: ${cfg.agency_csmkh_license}) &nbsp;→&nbsp; Kölcsönvevő: <strong>${site.company_name}</strong>
            </div>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <select onchange="App.selectWorker(this.value)" style="padding:8px 10px; border-radius:8px; border:1px solid #cbd5e1; font-weight:700; font-size:13px;">
              ${workerOptions}
            </select>
            <button class="btn btn-outline btn-sm" onclick="App.openNewWorkerModal()">➕ Új belépő</button>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <strong>${w.full_name}</strong> • ${w.job_title} (FEOR ${w.feor_code}) •
            <strong>${PrintDocBuilder.fmtFt(w.hourly_wage_ft)}/óra bruttó</strong> • Kezdés: ${w.start_date}
          </div>
          <div>${statusBadge}</div>
        </div>
      </div>

      <div class="stepper">
        <button class="step-tab ${this.state.workerStep === 1 ? "active" : ""} ${w.step1_info_ack ? "done" : ""}" onclick="App.setWorkerStep(1)">
          <div class="step-num">${w.step1_info_ack ? "✓ Kész" : "1. Lépés"}</div>
          <div class="step-name">Mt. &amp; Bér Tájékoztató</div>
        </button>
        <button class="step-tab ${this.state.workerStep === 2 ? "active" : ""} ${w.step2_osh_passed ? "done" : ""}" onclick="App.setWorkerStep(2)">
          <div class="step-num">${w.step2_osh_passed ? `✓ ${w.step2_osh_score}/${w.step2_osh_total}` : "2. Lépés"}</div>
          <div class="step-name">Munkavédelem &amp; Vizsga</div>
        </button>
        <button class="step-tab ${this.state.workerStep === 3 ? "active" : ""} ${w.step3_rules_ack ? "done" : ""}" onclick="App.setWorkerStep(3)">
          <div class="step-num">${w.step3_rules_ack ? "✓ Kész" : "3. Lépés"}</div>
          <div class="step-name">Munkavégzés Szabályai</div>
        </button>
        <button class="step-tab ${this.state.workerStep === 4 ? "active" : ""} ${w.step4_contract_signed ? "done" : ""}" onclick="App.setWorkerStep(4)">
          <div class="step-num">${w.step4_contract_signed ? "✓ Aláírva" : "4. Lépés"}</div>
          <div class="step-name">Szerződéskötés (Mt.)</div>
        </button>
        <button class="step-tab ${this.state.workerStep === 5 ? "active" : ""}" onclick="App.setWorkerStep(5)">
          <div class="step-num">5. Lépés</div>
          <div class="step-name">🖨 Nyomtatható Iratok</div>
        </button>
      </div>

      ${this.renderWorkerStepBody(w, cfg, site)}
    `;
  },

  renderWorkerStepBody(w, cfg, site) {
    if (this.state.workerStep === 1) return this.renderStep1Info(w, cfg, site);
    if (this.state.workerStep === 2) return this.renderStep2Osh(w, cfg, site);
    if (this.state.workerStep === 3) return this.renderStep3Rules(w, cfg, site);
    if (this.state.workerStep === 4) return this.renderStep4Contract(w, cfg, site);
    return this.renderStep5PrintPack(w, cfg, site);
  },

  renderStep1Info(w, cfg, site) {
    const leave = PrintDocBuilder.calcAnnualLeave(w.birth_date, w.children_count);
    const hrs = this.state.calcHours;
    const shiftHrs = this.state.calcShiftHours;
    const sunHrs = this.state.calcSundayHours;
    const otHrs = this.state.calcOvertimeHours;

    const baseGross = Math.round(hrs * w.hourly_wage_ft);
    const shiftGross = Math.round(shiftHrs * w.hourly_wage_ft * (cfg.shift_allowance_pct / 100));
    const sunGross = Math.round(sunHrs * w.hourly_wage_ft * (cfg.sunday_allowance_pct / 100));
    const otGross = Math.round(otHrs * w.hourly_wage_ft * (1 + cfg.overtime_allowance_pct / 100));
    const totalGross = baseGross + shiftGross + sunGross + otGross;
    const szja = w.under_25 ? 0 : Math.round(totalGross * 0.15);
    const tb = Math.round(totalGross * 0.185);
    const netTotal = totalGross - szja - tb;

    return `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">1. Kötelező Munkajogi &amp; Kikölcsönzési Tájékoztató (Mt. 46. § &amp; Mt. 214–222. §)</h3>
          <button class="btn btn-outline btn-sm" onclick="App.previewDoc('mt_notice')">🖨 Tájékoztató nyomtatása</button>
        </div>

        <div class="info-banner">
          <strong>Munkaerő-kölcsönzési alapelv (Mt. 215. § (4)):</strong> A Tisza-Work Kft. a kikölcsönzésért semmilyen közvetítési díjat nem kérhet Öntől!
          Az Ön alapbére a <strong>${cfg.effective_year}-os magyar garantált bérminimum (${PrintDocBuilder.fmtFt(cfg.guaranteed_min_monthly_ft)}/hó) 174 órás jogszabályi osztószámmal (Mt. 136. § (3)) számított arányos része: ${PrintDocBuilder.fmtFt(w.hourly_wage_ft)}/óra bruttó</strong>.
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <tbody>
              <tr><th style="width:28%;">Kölcsönbeadó (Munkáltató)</th><td><strong>${cfg.agency_name}</strong> (${cfg.agency_address}) • Nyilvántartási szám: <strong>${cfg.agency_csmkh_license}</strong> • HR: ${cfg.agency_hr_manager} (${cfg.agency_phone})</td></tr>
              <tr><th>Kölcsönvevő (Bonafarm Csoport)</th><td><strong>${site.company_name}</strong> • Telephely: ${site.site_address} • Helyszíni kapcsolattartó: <strong>${site.contact_person}</strong></td></tr>
              <tr><th>Munkáltatói jogkör megosztása (Mt. 218. §)</th><td><strong>Tisza-Work Kft.:</strong> munkaszerződés, munkabér és járulékfizetés, munkaügyi nyilvántartás, munkaviszony megszüntetése.<br><strong>${site.company_name}:</strong> munkaidő-beosztás, napi munkavégzés irányítása, helyszíni munkavédelem és HACCP felügyelet.</td></tr>
              <tr><th>Munkarend &amp; Pihenőidő</th><td>${w.work_schedule}. Munkaközi szünet: 6 óra felett 20 perc, 9 óra felett +25 perc (Mt. 103. §). Napi pihenőidő: min. 11 óra.</td></tr>
              <tr><th>Éves szabadsága (Mt. 115–119. §)</th><td>Alapszabadság 20 nap + életkori pótszabadság (${leave.age} év): ${leave.ageExtra} nap + gyermekek után (${w.children_count || 0} fő): ${leave.childExtra} nap = <strong>${leave.total} munkanap/év</strong> (időarányosan).</td></tr>
              <tr><th>Próbaidő &amp; Felmondási idő</th><td>Próbaidő: <strong>${cfg.probation_days} nap</strong> (Mt. 45. § (5)). Felmondási idő kölcsönzésnél: <strong>${cfg.notice_period_days} nap</strong> (Mt. 220. §). Max. kölcsönzési idő ugyanazon kölcsönvevőnél: ${cfg.max_leasing_years} év.</td></tr>
              <tr><th>Egyenlő bánásmód (Mt. 219. §)</th><td>Munkavédelmi, munkaidő-, pihenőidő- és üzemi étkezési/szociális feltételekben az <strong>1. naptól</strong>; munkabérben és juttatásokban legkésőbb a <strong>${cfg.equal_pay_day}. naptól</strong> azonos feltételek a Bonafarm saját dolgozóival!</td></tr>
              <tr><th>Bérfizetés &amp; Adatvédelem (GDPR)</th><td>Minden hónap 10. napjáig banki átutalással + részletes bérjegyzék. NAV T1041 bejelentés a munkába állás előtt megtörténik.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="calc-box">
          <h4 style="margin:0 0 10px; color:var(--navy);">🧮 Interaktív 2026-os Garantált Bérminimum Bérkalkulátor (${PrintDocBuilder.fmtFt(w.hourly_wage_ft)}/óra bruttó)</h4>
          <div class="form-grid">
            <div class="field"><label>Ledolgozott normál órák (hó)</label><input type="number" value="${hrs}" min="0" max="240" onchange="App.updateCalc('calcHours', this.value)" /></div>
            <div class="field"><label>Műszakpótlékos órák (18–06 óra, +${cfg.shift_allowance_pct}%)</label><input type="number" value="${shiftHrs}" min="0" max="180" onchange="App.updateCalc('calcShiftHours', this.value)" /></div>
            <div class="field"><label>Vasárnapi munkavégzés (óra, +${cfg.sunday_allowance_pct}%)</label><input type="number" value="${sunHrs}" min="0" max="60" onchange="App.updateCalc('calcSundayHours', this.value)" /></div>
            <div class="field"><label>Rendkívüli munkaidő / túlóra (óra, +${cfg.overtime_allowance_pct}%)</label><input type="number" value="${otHrs}" min="0" max="40" onchange="App.updateCalc('calcOvertimeHours', this.value)" /></div>
          </div>
          <div class="calc-result">
            <div class="calc-item"><span>Alapbér (${hrs} óra)</span><strong>${PrintDocBuilder.fmtFt(baseGross)}</strong></div>
            <div class="calc-item"><span>Pótlékok + Túlóra</span><strong>${PrintDocBuilder.fmtFt(shiftGross + sunGross + otGross)}</strong></div>
            <div class="calc-item"><span>Összes Bruttó bér</span><strong style="color:var(--navy);">${PrintDocBuilder.fmtFt(totalGross)}</strong></div>
            <div class="calc-item" style="border-color:var(--bonafarm); background:var(--bonafarm-soft);">
              <span>Becsült Nettó bér ${w.under_25 ? "(25 év alatti SZJA-mentes!)" : "(15% SZJA + 18,5% TB)"}</span>
              <strong style="color:var(--bonafarm);">${PrintDocBuilder.fmtFt(netTotal)}</strong>
            </div>
          </div>
        </div>

        <details style="margin-top:16px; border:1px solid var(--border); border-radius:10px; padding:12px 14px; background:#fff;">
          <summary style="font-weight:800; color:var(--navy); cursor:pointer;">👤 Saját személyes, adó- és bankszámlaadatok ellenőrzése / módosítása (szerződéshez)</summary>
          <form onsubmit="App.saveWorkerProfile(event)" style="margin-top:12px;">
            <div class="form-grid">
              <div class="field"><label>Teljes név</label><input name="full_name" value="${w.full_name || ""}" required /></div>
              <div class="field"><label>Anyja neve</label><input name="mother_name" value="${w.mother_name || ""}" /></div>
              <div class="field"><label>Születési hely</label><input name="birth_place" value="${w.birth_place || ""}" /></div>
              <div class="field"><label>Születési dátum</label><input type="date" name="birth_date" value="${w.birth_date || ""}" /></div>
              <div class="field"><label>Lakcím</label><input name="address" value="${w.address || ""}" /></div>
              <div class="field"><label>Adóazonosító jel</label><input name="tax_id" value="${w.tax_id || ""}" /></div>
              <div class="field"><label>TAJ szám</label><input name="taj_number" value="${w.taj_number || ""}" /></div>
              <div class="field"><label>Személyi igazolvány sz.</label><input name="id_card_no" value="${w.id_card_no || ""}" /></div>
              <div class="field"><label>Bankszámlaszám</label><input name="bank_account" value="${w.bank_account || ""}" /></div>
              <div class="field"><label>Telefonszám</label><input name="phone" value="${w.phone || ""}" /></div>
              <div class="field"><label>16 év alatti gyermekek száma</label><input type="number" name="children_count" value="${w.children_count || 0}" min="0" max="10" /></div>
              <div class="field" style="display:flex; align-items:flex-end;">
                <label style="cursor:pointer; font-size:13px; color:var(--navy);">
                  <input type="checkbox" name="under_25" ${w.under_25 ? "checked" : ""} /> 25 év alatti SZJA-mentesség
                </label>
              </div>
            </div>
            <div style="margin-top:12px;"><button type="submit" class="btn btn-primary btn-sm">💾 Személyes adatok mentése</button></div>
          </form>
        </details>

        <div style="margin-top:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-top:14px; border-top:1px solid var(--border);">
          <div>
            ${w.step1_info_ack
              ? `<span class="badge badge-green">✓ Mt. 46. § és Mt. 217. § tájékoztató elfogadva (${w.step1_ack_at})</span>`
              : `<span class="badge badge-gold">A továbblépéshez igazolja a tájékoztató megismerését!</span>`}
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-green" onclick="App.acknowledgeStep1()">✓ Megismertem és elfogadom a tájékoztatót → 2. Lépés</button>
          </div>
        </div>
      </div>
    `;
  },

  renderStep2Osh(w, cfg, site) {
    const modulesHtml = window.LEGAL_CONTENT.oshModules.map(m => `
      <div class="module-card">
        <span class="badge badge-navy">${m.badge}</span>
        <h3>${m.title}</h3>
        <ul>${m.points.map(p => `<li>${p}</li>`).join("")}</ul>
      </div>
    `).join("");

    const questionsHtml = window.LEGAL_CONTENT.examQuestions.map((item, qIdx) => {
      const chosen = this.state.quizAnswers[qIdx];
      let feedback = "";
      if (this.state.quizResult) {
        const isOk = chosen === item.correct;
        feedback = `<div class="quiz-explain ${isOk ? "ok" : "bad"}">${isOk ? "✓ Helyes válasz!" : "✕ Helytelen."} ${item.explain}</div>`;
      }
      return `
        <div class="quiz-q">
          <div class="quiz-q-title">${item.q}</div>
          ${item.options.map((opt, oIdx) => `
            <label class="quiz-opt">
              <input type="radio" name="q_${qIdx}" value="${oIdx}" ${chosen === oIdx ? "checked" : ""} onchange="App.pickQuizAnswer(${qIdx}, ${oIdx})" />
              ${opt}
            </label>
          `).join("")}
          ${feedback}
        </div>
      `;
    }).join("");

    return `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">2. Alapvető Munkavédelmi, Tűzvédelmi &amp; Bonafarm HACCP Oktatás (Mvt. 55. §)</h3>
          <button class="btn btn-outline btn-sm" onclick="App.previewDoc('osh_cert')">🖨 Oktatási jegyzőkönyv előnézete</button>
        </div>

        <div class="warning-banner">
          <strong>Telephely-specifikus veszélyforrások (${site.company_name}):</strong> ${site.hazards}<br>
          <strong>Kötelező egyéni védőeszközök (EVE):</strong> ${site.ppe_list}
        </div>

        ${modulesHtml}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📝 Kötelező Munkavédelmi &amp; Munkajogi Tudáspróba (10 kérdés • Sikeres: min. 80%)</h3>
          ${w.step2_osh_passed
            ? `<span class="badge badge-green">✓ SIKERES VIZSGA: ${w.step2_osh_score}/${w.step2_osh_total} (${w.step2_passed_at})</span>`
            : `<span class="badge badge-gold">Teljesítés szükséges a szerződéskötéshez</span>`}
        </div>

        ${questionsHtml}

        <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <button class="btn btn-primary" onclick="App.submitOshExam()">📊 Vizsga kiértékelése és rögzítése</button>
          ${w.step2_osh_passed ? `<button class="btn btn-green" onclick="App.setWorkerStep(3)">Tovább → 3. Lépés (Munkavégzés Szabályai)</button>` : ""}
        </div>
      </div>
    `;
  },

  renderStep3Rules(w, cfg, site) {
    const rulesHtml = window.LEGAL_CONTENT.workplaceRules.map(r => `
      <div class="module-card">
        <h3 style="margin-top:0;">${r.title}</h3>
        <p style="margin:0; font-size:13.8px;">${r.body}</p>
      </div>
    `).join("");

    return `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">3. Munkavégzés Szabályai &amp; ${site.company_name} Telephelyi Házirend</h3>
          <button class="btn btn-outline btn-sm" onclick="App.previewDoc('rules_doc')">🖨 Házirend nyomtatása</button>
        </div>
        ${rulesHtml}
        <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-top:14px; border-top:1px solid var(--border);">
          <div>
            ${w.step3_rules_ack
              ? `<span class="badge badge-green">✓ Munkavégzés szabályai elfogadva (${w.step3_ack_at})</span>`
              : `<span class="badge badge-gold">Kérjük, erősítse meg a szabályok megismerését!</span>`}
          </div>
          <button class="btn btn-green" onclick="App.acknowledgeStep3()">✓ Elfogadom a munkavégzés szabályait → 4. Lépés</button>
        </div>
      </div>
    `;
  },

  renderStep4Contract(w, cfg, site) {
    const ready = w.step1_info_ack && w.step2_osh_passed && w.step3_rules_ack;
    return `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">4. Szerződéskötési Folyamat — Kölcsönzési Munkaszerződés (Mt. 45. § &amp; Mt. 216. §)</h3>
          <button class="btn btn-outline btn-sm" onclick="App.previewDoc('contract')">🖨 Teljes szerződés előnézete / nyomtatása</button>
        </div>

        ${!ready ? `
          <div class="warning-banner">
            <strong>Figyelem!</strong> A munkaszerződés véglegesítéséhez és elektronikus aláírásához előbb teljesítenie kell az 1–3. lépéseket:
            ${!w.step1_info_ack ? " [1. Mt. tájékoztató]" : ""}
            ${!w.step2_osh_passed ? " [2. Munkavédelmi vizsga (min. 80%)]" : ""}
            ${!w.step3_rules_ack ? " [3. Munkavégzés szabályai]" : ""}
          </div>
        ` : ""}

        <div class="table-wrap" style="margin-bottom:16px;">
          <table class="data-table">
            <tbody>
              <tr><th style="width:28%;">Szerződés típusa</th><td><strong>${w.contract_type}</strong> (Mt. 216. § munkaerő-kölcsönzés céljából)</td></tr>
              <tr><th>Kölcsönbeadó</th><td>${cfg.agency_name} (Szeged) • Nyilv. sz.: ${cfg.agency_csmkh_license}</td></tr>
              <tr><th>Kölcsönvevő telephely</th><td><strong>${site.company_name}</strong> (${site.site_address})</td></tr>
              <tr><th>Munkavállaló</th><td><strong>${w.full_name}</strong> • Adóazonosító: ${w.tax_id || "—"} • TAJ: ${w.taj_number || "—"} • Bankszámla: ${w.bank_account || "—"}</td></tr>
              <tr><th>Munkakör &amp; Órabér</th><td>${w.job_title} (FEOR ${w.feor_code}) — <strong>${PrintDocBuilder.fmtFt(w.hourly_wage_ft)}/óra bruttó</strong> (2026-os garantált bérminimum arányos része)</td></tr>
              <tr><th>Kezdőnap, Próbaidő, Felmondás</th><td>Kezdés: <strong>${w.start_date}</strong> • Próbaidő: ${cfg.probation_days} nap • Felmondási idő: ${cfg.notice_period_days} nap (Mt. 220. §)</td></tr>
            </tbody>
          </table>
        </div>

        <div style="background:#f8fafc; border:1px solid var(--border); border-radius:10px; padding:16px;">
          <h4 style="margin:0 0 8px; color:var(--navy);">✍️ Munkavállalói aláírás és beküldés HR ellenjegyzésre</h4>
          <p style="font-size:13px; color:var(--muted); margin:0 0 10px;">
            Az alábbi aláírási mezőben egérrel vagy érintéssel írja alá a szerződéskötési szándéknyilatkozatot (a kinyomtatott okiratra is automatikusan rákerül, a klasszikus kézírásos aláírási sorral együtt).
          </p>
          <div class="sig-wrap">
            <canvas id="sigCanvas" width="460" height="120"></canvas>
          </div>
          <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="App.clearSignature()">🧹 Aláírás törlése</button>
            <button type="button" class="btn btn-green" ${!ready ? "disabled style='opacity:0.55; cursor:not-allowed;'" : ""} onclick="App.signContract()">
              ✓ Munkaszerződés aláírása és beküldése HR jóváhagyásra
            </button>
            ${w.step4_contract_signed ? `<span class="badge badge-green">✓ Aláírva (${w.step4_signed_at})</span>` : ""}
          </div>
        </div>
      </div>
    `;
  },

  renderStep5PrintPack(w, cfg, site) {
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">5. Hivatalos Nyomtatható Dokumentumcsomag — ${w.full_name} (${w.worker_code})</h3>
            <div style="font-size:13px; color:var(--muted);">Minden okirat szabályos A4-es oldaltörésekkel, cégfejléccel, Mt./Mvt. hivatkozásokkal és aláírási blokkal nyomtatható vagy PDF-be menthető.</div>
          </div>
          <button class="btn btn-green" onclick="App.previewDoc('full_dossier')">🖨 TELJES BELÉPTETÉSI DOSSZIÉ (5 OKIRAT EGYBEN)</button>
        </div>

        <div class="doc-cards">
          <div class="doc-tile">
            <div>
              <span class="badge badge-navy">Mt. 45. § &amp; Mt. 216. §</span>
              <h4 style="margin-top:6px;">1. Kölcsönzési Munkaszerződés</h4>
              <p>Teljes munkaszerződés a Tisza-Work Kft. és ${w.full_name} között (${site.company_name}, ${PrintDocBuilder.fmtFt(w.hourly_wage_ft)}/óra bruttó, ${cfg.probation_days} nap próbaidő).</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="App.previewDoc('contract')">👁 Előnézet &amp; Nyomtatás</button>
          </div>

          <div class="doc-tile">
            <div>
              <span class="badge badge-navy">Mt. 46. § &amp; Mt. 217. §</span>
              <h4 style="margin-top:6px;">2. Írásbeli Munkáltatói Tájékoztató</h4>
              <p>Kikölcsönzési tájékoztató: munkarend, pótlékok, pontos éves szabadságnapok, 15 napos felmondási idő, egyenlő bánásmód, GDPR.</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="App.previewDoc('mt_notice')">👁 Előnézet &amp; Nyomtatás</button>
          </div>

          <div class="doc-tile">
            <div>
              <span class="badge badge-green">Mvt. 55. § &amp; HACCP</span>
              <h4 style="margin-top:6px;">3. Munkavédelmi Oktatási Jegyzőkönyv</h4>
              <p>Hivatalos munkavédelmi, tűzvédelmi és HACCP vizsgaigazolás (${w.step2_osh_passed ? `${w.step2_osh_score}/${w.step2_osh_total} pont` : "folyamatban"}) munkavédelmi szakmérnöki aláírási blokkal.</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="App.previewDoc('osh_cert')">👁 Előnézet &amp; Nyomtatás</button>
          </div>

          <div class="doc-tile">
            <div>
              <span class="badge badge-gold">Bonafarm Telephelyi Rend</span>
              <h4 style="margin-top:6px;">4. Munkavégzés Szabályai &amp; Házirend</h4>
              <p>Beléptetés, blokkolás, műszakátadás, betegség bejelentése, üzleti titok és fotózási tilalom átvételi nyilatkozattal.</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="App.previewDoc('rules_doc')">👁 Előnézet &amp; Nyomtatás</button>
          </div>

          <div class="doc-tile">
            <div>
              <span class="badge badge-navy">Mvt. 56. § &amp; GDPR</span>
              <h4 style="margin-top:6px;">5. Védőeszköz (EVE) &amp; GDPR Nyilatkozat</h4>
              <p>S2 bakancs, munkaruha, hajháló, mágneskártya átadás-átvételi lap + GDPR és 25 év alatti SZJA-kedvezmény nyilatkozat.</p>
            </div>
            <button class="btn btn-primary btn-sm" onclick="App.previewDoc('ppe_gdpr')">👁 Előnézet &amp; Nyomtatás</button>
          </div>

          <div class="doc-tile" style="border-color:var(--bonafarm); background:var(--bonafarm-soft);">
            <div>
              <span class="badge badge-green">ÖSSZES IRAT EGYBEN</span>
              <h4 style="margin-top:6px;">6. Teljes Beléptetési Dosszié (5 oldal)</h4>
              <p>Mind az 5 kötelező munkajogi és munkavédelmi irat egyetlen folyamatos, A4-re tördelt, azonnal nyomtatható dokumentumban.</p>
            </div>
            <button class="btn btn-green btn-sm" onclick="App.previewDoc('full_dossier')">🖨 Teljes Dosszié Nyomtatása</button>
          </div>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // 2. HR MANAGER BACKEND
  // ==========================================================================
  renderHrLogin() {
    return `
      <div class="card" style="max-width:480px; margin:40px auto;">
        <h2 class="card-title" style="margin-bottom:8px;">👔 HR Manager Backend Belépés</h2>
        <p style="font-size:13.5px; color:var(--muted); margin-top:0;">
          Tisza-Work Kft. (Szeged) — Munkaügyi adminisztráció, szerződések ellenjegyzése, garantált bérminimum paraméterezés és hatósági Mvt. oktatási napló.
        </p>
        <form onsubmit="App.submitHrLogin(event)">
          <div class="field" style="margin-bottom:10px;">
            <label>HR Menedzser azonosító</label>
            <input id="hrEmail" value="hr@tiszawork-szeged.hu" required />
          </div>
          <div class="field" style="margin-bottom:14px;">
            <label>Jelszó (demó: <code>hr2026</code>)</label>
            <input type="password" id="hrPass" value="hr2026" required />
          </div>
          <div style="display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary" style="flex:1; justify-content:center;">🔐 Belépés a HR Backendbe</button>
          </div>
        </form>
      </div>
    `;
  },

  submitHrLogin(e) {
    e.preventDefault();
    const pass = document.getElementById("hrPass").value.trim();
    if (pass === "hr2026" || pass === "admin") {
      this.state.hrAuthed = true;
      this.toast("Üdvözöljük a Tisza-Work HR Manager Backend felületen!");
      this.render();
    } else {
      this.toast("Hibás jelszó! (Demó jelszó: hr2026)", true);
    }
  },

  renderHrBackend() {
    const cfg = this.state.config;
    const workers = this.state.workers;
    const total = workers.length;
    const oshDone = workers.filter(w => w.step2_osh_passed).length;
    const waitingHr = workers.filter(w => w.step4_contract_signed && !w.hr_approved).length;
    const activeCount = workers.filter(w => w.hr_approved).length;

    const filtered = workers.filter(w => {
      if (this.state.hrFilterSite !== "all" && w.site_id !== this.state.hrFilterSite) return false;
      if (this.state.hrSearch) {
        const q = this.state.hrSearch.toLowerCase();
        const hay = `${w.full_name} ${w.worker_code} ${w.job_title} ${w.tax_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const rowsHtml = filtered.map(w => {
      const site = this.getSite(w.site_id);
      const oshBadge = w.step2_osh_passed
        ? `<span class="badge badge-green">✓ ${w.step2_osh_score}/${w.step2_osh_total}</span>`
        : `<span class="badge badge-red">Nincs</span>`;
      const contractBadge = w.hr_approved
        ? `<span class="badge badge-green">✓ Aktív (Ellenjegyezve)</span>`
        : (w.step4_contract_signed
          ? `<span class="badge badge-gold">⏳ HR ellenjegyzésre vár</span>`
          : `<span class="badge badge-navy">Beléptetés (${[w.step1_info_ack, w.step2_osh_passed, w.step3_rules_ack].filter(Boolean).length}/4)</span>`);

      const approveBtn = (!w.hr_approved && w.step4_contract_signed)
        ? `<button class="btn btn-green btn-sm" onclick="App.hrToggleApprove(${w.id}, true)">✓ Ellenjegyzés</button>`
        : (w.hr_approved
          ? `<button class="btn btn-outline btn-sm" onclick="App.hrToggleApprove(${w.id}, false)">Visszavonás</button>`
          : ``);

      return `
        <tr>
          <td><strong>${w.full_name}</strong><br><small style="color:var(--muted);">${w.worker_code} • ${w.tax_id || "—"}</small></td>
          <td>${site.company_name.replace(" (Bonafarm Csoport)", "")}<br><small style="color:var(--muted);">${w.job_title}</small></td>
          <td><strong>${PrintDocBuilder.fmtFt(w.hourly_wage_ft)}/óra</strong><br><small style="color:var(--muted);">${w.under_25 ? "25 év alatti" : "Normál"}</small></td>
          <td>${w.step1_info_ack ? '<span class="badge badge-green">✓ Mt. 46.</span>' : '<span class="badge badge-red">Hiány</span>'} ${oshBadge} ${w.step3_rules_ack ? '<span class="badge badge-green">✓ Rend</span>' : ''}</td>
          <td>${contractBadge}</td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${approveBtn}
              <button class="btn btn-primary btn-sm" onclick="App.previewWorkerDoc(${w.id}, 'full_dossier')">🖨 Dosszié</button>
              <button class="btn btn-outline btn-sm" onclick="App.openWorkerInFrontend(${w.id})">👷 Megnyit</button>
              <button class="btn btn-outline btn-sm" onclick="App.deleteWorker(${w.id})" title="Törlés">🗑</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    const logsHtml = this.state.auditLog.slice(0, 12).map(l => `
      <tr>
        <td style="white-space:nowrap; font-size:12px; color:var(--muted);">${l.timestamp}</td>
        <td><strong>${l.actor}</strong></td>
        <td><span class="badge badge-navy">${l.action}</span></td>
        <td>${l.details}</td>
      </tr>
    `).join("");

    return `
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Összes kölcsönzött jelölt</div><div class="kpi-val">${total} fő</div><div class="kpi-sub">Tisza-Work Kft. × Bonafarm</div></div>
        <div class="kpi green"><div class="kpi-label">Aktív, jóváhagyott kikölcsönzés</div><div class="kpi-val">${activeCount} fő</div><div class="kpi-sub">HR ellenjegyzett munkaszerződés</div></div>
        <div class="kpi gold"><div class="kpi-label">HR ellenjegyzésre vár</div><div class="kpi-val">${waitingHr} fő</div><div class="kpi-sub">Dolgozó által már aláírva</div></div>
        <div class="kpi"><div class="kpi-label">Munkavédelmi &amp; HACCP vizsga</div><div class="kpi-val">${oshDone}/${total}</div><div class="kpi-sub">Mvt. 55. § megfelelőség: ${total ? Math.round((oshDone / total) * 100) : 0}%</div></div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">📋 Kölcsönzött Dolgozói Állomány &amp; Beléptetési Pipeline</h2>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-green btn-sm" onclick="App.openNewWorkerModal()">➕ Új dolgozó felvétele</button>
            <button class="btn btn-primary btn-sm" onclick="App.previewGroupOshRegistry()">🖨 Csoportos Munkavédelmi Oktatási Napló (Mvt. 55. §)</button>
            <button class="btn btn-outline btn-sm" onclick="App.exportCsv()">⬇ Bérszámfejtési CSV export</button>
            ${this.state.backendMode === "local" ? `<button class="btn btn-outline btn-sm" onclick="App.resetDemoData()">↺ Demó adatok visszaállítása</button>` : ""}
          </div>
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
          <input placeholder="Keresés név, azonosító, adóazonosító vagy munkakör szerint..." value="${this.state.hrSearch}"
                 oninput="App.state.hrSearch = this.value; App.render();"
                 style="flex:1; min-width:240px; padding:8px 12px; border:1px solid #cbd5e1; border-radius:8px;" />
          <select onchange="App.state.hrFilterSite = this.value; App.render();" style="padding:8px 12px; border:1px solid #cbd5e1; border-radius:8px; font-weight:700;">
            <option value="all" ${this.state.hrFilterSite === "all" ? "selected" : ""}>Összes Bonafarm telephely</option>
            <option value="pick-szeged" ${this.state.hrFilterSite === "pick-szeged" ? "selected" : ""}>Pick Szeged Zrt. (Szabadkai út 18.)</option>
            <option value="sole-mizo-szeged" ${this.state.hrFilterSite === "sole-mizo-szeged" ? "selected" : ""}>Sole-Mizo Zrt. (Budapesti út 6.)</option>
          </select>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Munkavállaló</th>
                <th>Bonafarm telephely &amp; Munkakör</th>
                <th>Bruttó órabér</th>
                <th>Mt. &amp; Mvt. Kötelezettségek</th>
                <th>Szerződés státusz</th>
                <th>HR műveletek</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || `<tr><td colspan="6" style="text-align:center; color:var(--muted);">Nincs találat.</td></tr>`}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">⚖️ Jogszabályi Bér- és Mt. Paraméterek (${cfg.effective_year}. évi Garantált Bérminimum)</h3>
        </div>
        <form onsubmit="App.saveLegalConfig(event)">
          <div class="form-grid">
            <div class="field"><label>Havi bruttó garantált bérminimum (Ft)</label><input type="number" name="guaranteed_min_monthly_ft" value="${cfg.guaranteed_min_monthly_ft}" required /></div>
            <div class="field"><label>Mt. 136. § osztószám (óra/hó)</label><input type="number" name="statutory_monthly_hours" value="${cfg.statutory_monthly_hours}" required /></div>
            <div class="field"><label>Számított min. bruttó órabér (Ft)</label><input value="${cfg.hourly_wage_ft} Ft/óra" disabled /></div>
            <div class="field"><label>Műszakpótlék (%)</label><input type="number" name="shift_allowance_pct" value="${cfg.shift_allowance_pct}" /></div>
            <div class="field"><label>Vasárnapi pótlék (%)</label><input type="number" name="sunday_allowance_pct" value="${cfg.sunday_allowance_pct}" /></div>
            <div class="field"><label>Túlóra pótlék (%)</label><input type="number" name="overtime_allowance_pct" value="${cfg.overtime_allowance_pct}" /></div>
            <div class="field"><label>Próbaidő (nap, max. 90)</label><input type="number" name="probation_days" value="${cfg.probation_days}" max="90" /></div>
            <div class="field"><label>Kölcsönzési felmondási idő (nap)</label><input type="number" name="notice_period_days" value="${cfg.notice_period_days}" /></div>
          </div>
          <div style="margin-top:12px;">
            <button type="submit" class="btn btn-primary btn-sm">💾 Jogszabályi paraméterek mentése</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🕒 Munkaügyi &amp; Oktatási Audit Napló (Hatósági visszakereshetőség)</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Időpont</th><th>Végrehajtó</th><th>Esemény</th><th>Részletek</th></tr></thead>
            <tbody>${logsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  // ==========================================================================
  // INTERAKCIÓK & API HÍVÁSOK
  // ==========================================================================
  selectWorker(id) {
    this.state.activeWorkerId = Number(id);
    this.state.quizAnswers = {};
    this.state.quizResult = null;
    this.render();
  },

  setWorkerStep(step) {
    this.state.workerStep = step;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  updateCalc(key, val) {
    this.state[key] = Math.max(0, Number(val) || 0);
    this.render();
  },

  async saveWorkerProfile(e) {
    e.preventDefault();
    const w = this.getActiveWorker();
    const fd = new FormData(e.target);
    const payload = { step: "profile", under_25: fd.get("under_25") === "on" };
    for (const [k, v] of fd.entries()) {
      if (k !== "under_25") payload[k] = v;
    }
    const res = await this.api("POST", `/api/workers/${w.id}/step`, payload);
    if (res.ok) {
      await this.refreshData();
      this.toast("Személyes adatok elmentve a szerződéshez!");
      this.render();
    }
  },

  async acknowledgeStep1() {
    const w = this.getActiveWorker();
    await this.api("POST", `/api/workers/${w.id}/step`, { step: "step1" });
    await this.refreshData();
    this.toast("Mt. 46. § és Mt. 217. § tájékoztató elfogadása rögzítve!");
    this.state.workerStep = 2;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  pickQuizAnswer(qIdx, oIdx) {
    this.state.quizAnswers[qIdx] = oIdx;
  },

  async submitOshExam() {
    const qs = window.LEGAL_CONTENT.examQuestions;
    let score = 0;
    for (let i = 0; i < qs.length; i++) {
      if (this.state.quizAnswers[i] === qs[i].correct) score++;
    }
    this.state.quizResult = { score, total: qs.length };
    const w = this.getActiveWorker();
    await this.api("POST", `/api/workers/${w.id}/step`, { step: "step2", score, total: qs.length });
    await this.refreshData();
    if (score >= 8) {
      this.toast(`Gratulálunk! Sikeres munkavédelmi & HACCP vizsga: ${score}/${qs.length} (${score * 10}%)!`);
    } else {
      this.toast(`Eredmény: ${score}/${qs.length}. A sikerhez legalább 8 helyes válasz (80%) szükséges — tekintse át a magyarázatokat és próbálja újra!`, true);
    }
    this.render();
  },

  async acknowledgeStep3() {
    const w = this.getActiveWorker();
    await this.api("POST", `/api/workers/${w.id}/step`, { step: "step3" });
    await this.refreshData();
    this.toast("Munkavégzés szabályai és Bonafarm házirend elfogadva!");
    this.state.workerStep = 4;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  initSignatureCanvas() {
    const canvas = document.getElementById("sigCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "#0e2742";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const w = this.getActiveWorker();
    if (w && w.worker_signature_data) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = w.worker_signature_data;
    }

    let drawing = false;
    const pos = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const t = ev.touches ? ev.touches[0] : ev;
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    };
    const start = (ev) => { drawing = true; const p = pos(ev); ctx.beginPath(); ctx.moveTo(p.x, p.y); this._hasDrawnSig = true; };
    const move = (ev) => { if (!drawing) return; ev.preventDefault(); const p = pos(ev); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const end = () => { drawing = false; };

    canvas.onmousedown = start;
    canvas.onmousemove = move;
    window.onmouseup = end;
    canvas.ontouchstart = start;
    canvas.ontouchmove = move;
    canvas.ontouchend = end;
  },

  clearSignature() {
    const canvas = document.getElementById("sigCanvas");
    if (!canvas) return;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    this._hasDrawnSig = false;
  },

  async signContract() {
    const w = this.getActiveWorker();
    const canvas = document.getElementById("sigCanvas");
    const sigData = canvas ? canvas.toDataURL("image/png") : "";
    const res = await this.api("POST", `/api/workers/${w.id}/step`, { step: "step4", signature_data: sigData });
    if (!res.ok) {
      this.toast(res.data.error || "Hiba az aláírás során!", true);
      return;
    }
    await this.refreshData();
    this.toast("Munkaszerződés aláírva és beküldve HR ellenjegyzésre! Az összes irat nyomtatható.");
    this.state.workerStep = 5;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  openNewWorkerModal() {
    const d = document.getElementById("nwStartDate");
    if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
    const wageEl = document.getElementById("nwHourlyWage");
    if (wageEl && this.state.config) {
      wageEl.min = this.state.config.hourly_wage_ft;
      wageEl.value = this.state.config.hourly_wage_ft;
    }
    document.getElementById("newWorkerModal").classList.add("open");
  },

  closeNewWorkerModal() {
    document.getElementById("newWorkerModal").classList.remove("open");
  },

  async submitNewWorker(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = { under_25: fd.get("under_25") === "on", actor: this.state.role === "hr" ? "Nagy Eszter (HR Menedzser)" : "Önregisztráció" };
    for (const [k, v] of fd.entries()) {
      if (k !== "under_25") payload[k] = v;
    }
    const res = await this.api("POST", "/api/workers", payload);
    if (!res.ok) {
      this.toast(res.data.error || "Hiba a mentéskor!", true);
      return;
    }
    this.closeNewWorkerModal();
    e.target.reset();
    await this.refreshData();
    this.state.activeWorkerId = res.data.worker.id;
    this.state.workerStep = 1;
    this.toast(`Új belépő rögzítve: ${res.data.worker.full_name} (${res.data.worker.worker_code})!`);
    this.render();
  },

  async hrToggleApprove(workerId, approve) {
    const res = await this.api("POST", `/api/workers/${workerId}/hr`, { hr_approved: approve });
    if (!res.ok) {
      this.toast(res.data.error || "Nem jóváhagyható!", true);
      return;
    }
    await this.refreshData();
    this.toast(approve ? "Kölcsönzési munkaszerződés HR által ellenjegyezve!" : "Jóváhagyás visszavonva.");
    this.render();
  },

  openWorkerInFrontend(workerId) {
    this.state.activeWorkerId = workerId;
    this.state.workerStep = 1;
    this.switchRole("worker");
  },

  async deleteWorker(workerId) {
    if (!confirm("Biztosan törli ezt a munkavállalói rekordot?")) return;
    await this.api("DELETE", `/api/workers/${workerId}`);
    await this.refreshData();
    this.toast("Rekord törölve.");
    this.render();
  },

  async saveLegalConfig(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {};
    for (const [k, v] of fd.entries()) payload[k] = Number(v);
    const res = await this.api("POST", "/api/config", payload);
    if (res.ok) {
      await this.refreshData();
      this.toast(`Jogszabályi paraméterek frissítve! Új alap órabér: ${this.state.config.hourly_wage_ft} Ft/óra bruttó.`);
      this.render();
    }
  },

  exportCsv() {
    if (this.state.backendMode === "server") {
      window.location.href = "/api/export/csv";
      return;
    }
    const header = [
      "Azonosító","Teljes név","Adóazonosító","TAJ","Bonafarm telephely","Munkakör","FEOR",
      "Órabér (Ft bruttó)","Kezdés","25 év alatti","Mt. Tájékoztató","Munkavédelmi vizsga (%)",
      "Házirend elfogadva","Szerződés aláírva","HR jóváhagyva","HR megjegyzés"
    ];
    const rows = this.state.workers.map(w => {
      const pct = w.step2_osh_passed ? `${Math.round((w.step2_osh_score / Math.max(1, w.step2_osh_total)) * 100)}%` : "Nincs";
      return [
        w.worker_code, w.full_name, w.tax_id, w.taj_number, w.site_id, w.job_title, w.feor_code,
        w.hourly_wage_ft, w.start_date, w.under_25 ? "Igen" : "Nem",
        w.step1_info_ack ? "Igen" : "Nem", pct, w.step3_rules_ack ? "Igen" : "Nem",
        w.step4_contract_signed ? "Igen" : "Nem", w.hr_approved ? "Igen" : "Folyamatban", w.hr_notes
      ].map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";");
    });
    const csv = "\ufeff" + header.join(";") + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "TiszaWork_Bonafarm_Beleptetes_2026.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    this.toast("Bérszámfejtési CSV letöltve!");
  },

  async resetDemoData() {
    LocalDemoBackend.reset();
    await this.refreshData();
    this.toast("Demó adatok visszaállítva az alapállapotra!");
    this.render();
  },

  // ==========================================================================
  // NYOMTATÁSI MOTOR
  // ==========================================================================
  previewDoc(kind) {
    const w = this.getActiveWorker();
    if (!w) return;
    this.previewWorkerDoc(w.id, kind);
  },

  previewWorkerDoc(workerId, kind) {
    const w = this.state.workers.find(x => x.id === Number(workerId));
    if (!w) return;
    const cfg = this.state.config;
    const sites = this.state.sites;

    let html = "";
    let title = "";
    switch (kind) {
      case "contract":     html = PrintDocBuilder.buildContract(w, cfg, sites); title = `Kölcsönzési Munkaszerződés — ${w.full_name}`; break;
      case "mt_notice":    html = PrintDocBuilder.buildMtNotice(w, cfg, sites); title = `Mt. 46. § & 217. § Tájékoztató — ${w.full_name}`; break;
      case "osh_cert":     html = PrintDocBuilder.buildOshCertificate(w, cfg, sites); title = `Munkavédelmi & HACCP Jegyzőkönyv — ${w.full_name}`; break;
      case "rules_doc":    html = PrintDocBuilder.buildRulesDoc(w, cfg, sites); title = `Munkavégzés Szabályai & Házirend — ${w.full_name}`; break;
      case "ppe_gdpr":     html = PrintDocBuilder.buildPpeGdprDoc(w, cfg, sites); title = `Védőeszköz (EVE) & GDPR Nyilatkozat — ${w.full_name}`; break;
      default:             html = PrintDocBuilder.buildFullDossier(w, cfg, sites); title = `Teljes Beléptetési Dosszié (5 okirat) — ${w.full_name}`; break;
    }

    document.getElementById("previewModalTitle").textContent = title;
    document.getElementById("previewModalBody").innerHTML = html;
    document.getElementById("printStage").innerHTML = html;
    document.getElementById("previewModal").classList.add("open");
  },

  previewGroupOshRegistry() {
    const html = PrintDocBuilder.buildGroupOshRegistry(this.state.workers, this.state.config, this.state.sites);
    document.getElementById("previewModalTitle").textContent = "Csoportos Munkavédelmi Oktatási Napló (Mvt. 55. § — Hatósági Audit)";
    document.getElementById("previewModalBody").innerHTML = html;
    document.getElementById("printStage").innerHTML = html;
    document.getElementById("previewModal").classList.add("open");
  },

  closePreview() {
    document.getElementById("previewModal").classList.remove("open");
  },

  executePrint() {
    window.print();
  }
};

window.addEventListener("DOMContentLoaded", () => App.init());
