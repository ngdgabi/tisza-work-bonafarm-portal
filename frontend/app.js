// ============================================================================
// Tisza-Work Kft. (Szeged) × Bonafarm Csoport
// Dolgozói Frontend + HR Manager Backend SPA
// ============================================================================

const App = {
  state: {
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
    hrEditingWorkerId: null,
    quizAnswers: {},
    quizResult: null,
    calcHours: 174,
    calcShiftHours: 58,
    calcSundayHours: 8,
    calcOvertimeHours: 0
  },

  async init() {
    await this.refreshData();
    if (!this.state.activeWorkerId && this.state.workers.length) {
      // Alapból válasszuk a legújabb még beléptetés alatt álló dolgozót (vagy az elsőt)
      const inProgress = this.state.workers.find(w => !w.hr_approved);
      this.state.activeWorkerId = (inProgress || this.state.workers[0]).id;
    }
    this.render();
  },

  async refreshData() {
    const res = await fetch("/api/bootstrap");
    const data = await res.json();
    this.state.config = data.config;
    this.state.sites = data.sites;
    this.state.workers = data.workers;
    this.state.auditLog = data.audit_log;
    const pill = document.getElementById("topWagePill");
    if (pill && data.config) {
      pill.textContent = `${data.config.effective_year} Garantált bérminimum: ${Number(data.config.hourly_wage_ft).toLocaleString("hu-HU")} Ft/óra bruttó (${Number(data.config.guaranteed_min_monthly_ft).toLocaleString("hu-HU")} Ft/hó)`;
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

  // Lépés 1: Teljes Mt. 46. § + Mt. 214–222. § Tájékoztató + Bérkalkulátor + Személyes adatok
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

  // Lépés 2: Munkavédelmi, Tűzvédelmi & HACCP Oktatás + 10 kérdéses vizsga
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

  // Lépés 3: Munkavégzés Szabályai & Bonafarm Házirend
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

  // Lépés 4: Szerződéskötési Folyamat (Mt. 42–45. § & Mt. 216. §) + Aláírópad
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

  // Lépés 5: Teljes Nyomtatható Dokumentumcsomag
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
  // 2. HR MANAGER BACKEND (ADMINISZTRÁCIÓ, ELLENJEGYZÉS, AUDIT & NYOMTATÁS)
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
            <a class="btn btn-outline btn-sm" href="/api/export/csv" download>⬇ Bérszámfejtési CSV export</a>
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
    const res = await fetch(`/api/workers/${w.id}/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      await this.refreshData();
      this.toast("Személyes adatok elmentve a szerződéshez!");
      this.render();
    }
  },

  async acknowledgeStep1() {
    const w = this.getActiveWorker();
    await fetch(`/api/workers/${w.id}/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "step1" })
    });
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
    await fetch(`/api/workers/${w.id}/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "step2", score, total: qs.length })
    });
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
    await fetch(`/api/workers/${w.id}/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "step3" })
    });
    await this.refreshData();
    this.toast("Munkavégzés szabályai és Bonafarm házirend elfogadva!");
    this.state.workerStep = 4;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  // HTML5 Canvas Aláírópad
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
    const res = await fetch(`/api/workers/${w.id}/step`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "step4", signature_data: sigData })
    });
    const body = await res.json();
    if (!res.ok) {
      this.toast(body.error || "Hiba az aláírás során!", true);
      return;
    }
    await this.refreshData();
    this.toast("Munkaszerződés aláírva és beküldve HR ellenjegyzésre! Az összes irat nyomtatható.");
    this.state.workerStep = 5;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  // HR Backend műveletek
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
    const res = await fetch("/api/workers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const body = await res.json();
    if (!res.ok) {
      this.toast(body.error || "Hiba a mentéskor!", true);
      return;
    }
    this.closeNewWorkerModal();
    e.target.reset();
    await this.refreshData();
    this.state.activeWorkerId = body.worker.id;
    this.state.workerStep = 1;
    this.toast(`Új belépő rögzítve: ${body.worker.full_name} (${body.worker.worker_code})!`);
    this.render();
  },

  async hrToggleApprove(workerId, approve) {
    const res = await fetch(`/api/workers/${workerId}/hr`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hr_approved: approve })
    });
    const body = await res.json();
    if (!res.ok) {
      this.toast(body.error || "Nem jóváhagyható!", true);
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
    await fetch(`/api/workers/${workerId}`, { method: "DELETE" });
    await this.refreshData();
    this.toast("Rekord törölve.");
    this.render();
  },

  async saveLegalConfig(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {};
    for (const [k, v] of fd.entries()) payload[k] = Number(v);
    const res = await fetch("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      await this.refreshData();
      this.toast(`Jogszabályi paraméterek frissítve! Új alap órabér: ${this.state.config.hourly_wage_ft} Ft/óra bruttó.`);
      this.render();
    }
  },

  // ==========================================================================
  // NYOMTATÁSI MOTOR (Egyedi okiratok, Teljes Dosszié & Csoportos Oktatási Napló)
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
