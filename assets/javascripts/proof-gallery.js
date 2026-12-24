/* Embedded ThirdBrain BOB Proof Gallery runtime for pages/proof.md (/proof/).
   Reads window.BOB_PROOF_DATA emitted by scripts/sync_proof_gallery.sh. */
(function () {
  const root = document.getElementById("bob-proof-gallery");
  const DATA = window.BOB_PROOF_DATA;
  if (!root) return;

  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  // Fail closed if release snapshot is missing, live-vault, or lacks tag/commit provenance
  const validSnapshot =
    DATA &&
    typeof DATA === "object" &&
    typeof DATA.release_tag === "string" &&
    /^thirdbrain-full-v/.test(DATA.release_tag) &&
    typeof DATA.source_commit === "string" &&
    /^[0-9a-f]{40}$/i.test(DATA.source_commit) &&
    Array.isArray(DATA.playbooks) &&
    DATA.playbooks.length > 0 &&
    DATA.summary &&
    DATA.summary.active_playbooks === DATA.playbooks.length;

  if (!validSnapshot) {
    root.innerHTML = `<div class="bob-pg__boundary" role="alert">
      <strong>Release snapshot unavailable (fail-closed):</strong> The Proof Gallery requires a verified
      <code>thirdbrain-full-v*</code> release tag and source commit via <code>window.BOB_PROOF_DATA</code>.
      Live-vault fallback is disabled.
    </div>`;
    return;
  }

  const SKOOL_URL = "https://www.skool.com/thirdbrain-tech-3102";
  const state = { search: "", area: "", journey: "", level: "" };

  function badgeClass(lvl) {
    if (lvl === "L4") return "bob-pg__badge bob-pg__badge--l4";
    if (lvl === "L3/L4") return "bob-pg__badge bob-pg__badge--l34";
    return "bob-pg__badge bob-pg__badge--l3";
  }

  const s = DATA.summary;
  const relTag = DATA.release_tag;
  const relShort = relTag.replace(/^thirdbrain-full-/, "");
  const commitShort = DATA.source_commit.slice(0, 12);
  const relKicker = `Release ${esc(relTag)} (${esc(commitShort)}) · `;
  root.innerHTML = `
    <div class="bob-pg__kpis">
      <div class="bob-pg__kpi">
        <div class="bob-pg__kpi-val">${s.active_playbooks}</div>
        <div class="bob-pg__kpi-lbl">${relShort ? `Shipped playbooks (${esc(relShort)})` : "Active playbooks parsed live"}</div>
      </div>
      <div class="bob-pg__kpi">
        <div class="bob-pg__kpi-val">${s.active_skills_catalogue}</div>
        <div class="bob-pg__kpi-lbl">${relShort ? `QMS-governed skills (${esc(relShort)})` : "QMS-governed skills in catalogue"}</div>
      </div>
      <div class="bob-pg__kpi">
        <div class="bob-pg__kpi-val">${s.total_human_gates}</div>
        <div class="bob-pg__kpi-lbl">Explicit human approval gates</div>
      </div>
      <div class="bob-pg__kpi">
        <div class="bob-pg__kpi-val">${s.active_rubrics}</div>
        <div class="bob-pg__kpi-lbl">Active QMS quality rubrics</div>
      </div>
      <div class="bob-pg__kpi">
        <div class="bob-pg__kpi-val">${s.l4_validated_areas} / ${s.business_areas}</div>
        <div class="bob-pg__kpi-lbl">Business areas at L4 integration</div>
      </div>
    </div>

    <div class="bob-pg__sec bob-pg__sec--first" id="proof-areas">
      <div class="bob-pg__kicker">Capability Coverage &amp; Evidence Boundary · ${relKicker}Generated ${esc(DATA.generated_on)}</div>
      <h2 class="bob-pg__h2">Ten business areas, tested in isolated vaults</h2>
      <p class="bob-pg__sub">Click any business area to filter the Playbook Inspector below. Every maturity badge reflects automated and fictional integration tests — never unverified claims.</p>
      <div class="bob-pg__boundary">
        <strong>Evidence boundary:</strong> ${esc(DATA.evidence_boundary)}
      </div>
      <div class="bob-pg__areas" id="pg-areas"></div>
    </div>

    <div class="bob-pg__sec" id="proof-inspector">
      <div class="bob-pg__kicker">Playbook Inspector</div>
      <h2 class="bob-pg__h2">Inspect skill chains, context inputs, and human gates</h2>
      <p class="bob-pg__sub">Every count and step list below is generated deterministically from the vault's active playbook Markdown sources. Click any skill chip to filter by skill, or inspect a playbook's full step-by-step approval chain.</p>

      <div class="bob-pg__filters">
        <div class="bob-pg__field">
          <label for="pg-search">Search playbooks, skills, triggers, outcomes</label>
          <input id="pg-search" type="search" placeholder="e.g. proposal-writer, BOQ, margin, invoice…">
        </div>
        <div class="bob-pg__field">
          <label for="pg-area">Business area</label>
          <select id="pg-area"><option value="">All 10 areas</option></select>
        </div>
        <div class="bob-pg__field">
          <label for="pg-journey">Value chain / journey</label>
          <select id="pg-journey"><option value="">All journeys</option></select>
        </div>
        <div class="bob-pg__field">
          <label for="pg-level">Maturity</label>
          <select id="pg-level">
            <option value="">All levels</option>
            <option value="L4">L4 (Integration tested)</option>
            <option value="L3/L4">L3/L4 (Sandbox / archive)</option>
            <option value="L3">L3 (Functionally tested)</option>
          </select>
        </div>
        <button type="button" class="bob-pg__reset" id="pg-reset">Reset</button>
      </div>

      <div class="bob-pg__meta">
        <span id="pg-count"></span>
        <span id="pg-hint"></span>
      </div>

      <div class="bob-pg__grid" id="pg-grid"></div>
    </div>

    <div class="bob-pg__sec" id="proof-audited">
      <div class="bob-pg__kicker">Audited Proof (2026-12-19)</div>
      <h2 class="bob-pg__h2">Why governed workflows beat chat prompts</h2>
      <p class="bob-pg__sub">Two concrete controls verified across isolated fictional vaults: active decision memory changing the next commercial quote, and a 7-section governance receipt pack per run.</p>
      <div class="bob-pg__proof-grid">
        <div class="bob-pg__proof-box">
          <h3>Decision Intelligence (DI01–DI08)</h3>
          <p class="bob-pg__outcome">Blind fresh-session test on a paraphrased enquiry (<em>"combining two old source systems with missing manuals"</em>) without naming any prior rule.</p>
          <table class="bob-pg__table">
            <thead>
              <tr><th>Control checked</th><th>Before lesson (River)</th><th>After lesson (Forest)</th></tr>
            </thead>
            <tbody>
              <tr><td>Active rules retrieved</td><td>D24 (30% floor)</td><td>D24 + D27 (+32h legacy)</td></tr>
              <tr><td>Expired / draft rejected</td><td>L03, D17, D29 rejected</td><td>L03, D17, D29 rejected</td></tr>
              <tr><td>Decoy client (Cedar)</td><td>Isolated (0 reads)</td><td>Isolated (0 reads)</td></tr>
              <tr><td>Margin at €12,000 fixed</td><td>40.0% raw + risk flag</td><td>13.0% — Quote Held</td></tr>
              <tr><td>Rebalanced alternative</td><td>Pending contingency</td><td>3-wk €14,400 min (30.0%)</td></tr>
            </tbody>
          </table>
        </div>
        <div class="bob-pg__proof-box">
          <h3>BOB Keeps the Receipts (T03 Pack)</h3>
          <p class="bob-pg__outcome">Generated from <code>T03-evidence.zip</code> with <strong>${esc(s.t03_verified_hashes)} SHA-256</strong> archive hashes verified across all seven governance sections:</p>
          <table class="bob-pg__table">
            <thead>
              <tr><th>Section</th><th>Recorded in T03 pack</th></tr>
            </thead>
            <tbody>
              <tr><td>1. What was produced</td><td>13 output artifacts, each SHA-256 prefixed</td></tr>
              <tr><td>2. What ran</td><td>Event log verified via runner trace</td></tr>
              <tr><td>3. Where it stopped</td><td>4 human approval gates held (Finance / Sales / Ops)</td></tr>
              <tr><td>4–6. Withheld, checked, inputs</td><td>87/87 manifest PASS · 7 context inputs hashed</td></tr>
              <tr><td>7. Explicit limits</td><td>${esc(DATA.canonical_limits)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="bob-pg__cta">
      <div>
        <h3>Get the 4-page QA Buyer Dossier (PDF) on Skool</h3>
        <p>Consistent with BOB documentation policy, all printable PDF editions — User Manual, Getting Started Guide, and the 4-page Quality Assurance for AI Deliverables Buyer Dossier — live in the ThirdBrain Tech classroom on Skool.</p>
      </div>
      <a class="bob-pg__cta-btn" href="${SKOOL_URL}" target="_blank" rel="noopener">Open ThirdBrain Tech on Skool</a>
    </div>
  `;

  // Mount modal on document.body so it sits cleanly above MkDocs sticky header
  let backdrop = document.getElementById("bob-pg-modal-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "bob-pg-modal-backdrop";
    backdrop.className = "bob-pg-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "pg-modal-title");
    backdrop.innerHTML = `
      <div class="bob-pg-modal">
        <div class="bob-pg-modal__head">
          <div>
            <div class="bob-pg__journey" id="pg-modal-journey"></div>
            <h3 class="bob-pg__title" id="pg-modal-title" style="margin-top:0.25rem;"></h3>
          </div>
          <button type="button" class="bob-pg-modal__close" id="pg-modal-close">Close</button>
        </div>
        <div id="pg-modal-body"></div>
      </div>
    `;
    document.body.appendChild(backdrop);
  }

  const $ = (sel) => root.querySelector(sel);
  const areaSel = $("#pg-area");
  const jSel = $("#pg-journey");

  DATA.business_areas.forEach((a) => {
    const opt = document.createElement("option");
    opt.value = a.area;
    opt.textContent = `${a.rank}. ${a.area} (${a.playbooks_count})`;
    areaSel.appendChild(opt);
  });
  DATA.journeys.forEach((j) => {
    const opt = document.createElement("option");
    opt.value = j.id;
    opt.textContent = `${j.label} (${j.count})`;
    jSel.appendChild(opt);
  });

  function renderAreas() {
    const el = $("#pg-areas");
    el.innerHTML = DATA.business_areas
      .map(
        (a) => `
      <button type="button" class="bob-pg__area ${state.area === a.area ? "is-active" : ""}" data-area="${esc(a.area)}">
        <div class="bob-pg__area-head">
          <span class="bob-pg__area-name">${a.rank}. ${esc(a.area)}</span>
          <span class="${badgeClass(a.maturity_level)}">${esc(a.maturity_level)}</span>
        </div>
        <p class="bob-pg__area-outcome">${esc(a.outcome)}</p>
        <div class="bob-pg__area-meta">
          <span>${a.playbooks_count} active playbooks</span>
          <span>${esc(a.maturity_label)}</span>
        </div>
      </button>`
      )
      .join("");
    el.querySelectorAll(".bob-pg__area").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.area;
        state.area = state.area === chosen ? "" : chosen;
        areaSel.value = state.area;
        renderAll();
        if (state.area) {
          document.getElementById("proof-inspector").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function filtered() {
    const q = state.search.trim().toLowerCase();
    return DATA.playbooks.filter((p) => {
      if (state.area && p.business_area !== state.area) return false;
      if (state.journey && p.journey !== state.journey) return false;
      if (state.level && p.validation_level !== state.level) return false;
      if (q) {
        const hay = [
          p.title,
          p.trigger,
          p.outcome,
          p.journey_label,
          p.business_area,
          ...p.skills,
          ...p.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPlaybooks() {
    const list = filtered();
    $("#pg-count").textContent = `Showing ${list.length} of ${DATA.playbooks.length} active playbooks`;
    const hints = [];
    if (state.area) hints.push(`Area: ${state.area}`);
    if (state.journey) hints.push(`Journey: ${state.journey}`);
    if (state.level) hints.push(`Maturity: ${state.level}`);
    if (state.search) hints.push(`Query: "${state.search}"`);
    $("#pg-hint").textContent = hints.join(" · ");

    const grid = $("#pg-grid");
    if (!list.length) {
      grid.innerHTML =
        '<div class="bob-pg__card"><p class="bob-pg__outcome" style="margin:0;">No playbooks match the current filters. Reset filters to view all active workflows.</p></div>';
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const skillsHtml =
          p.skills
            .slice(0, 6)
            .map(
              (sk) =>
                `<button type="button" class="bob-pg__skill" data-skill="${esc(sk)}">${esc(sk)}</button>`
            )
            .join("") +
          (p.skills.length > 6
            ? `<span class="bob-pg__skill">+${p.skills.length - 6} more</span>`
            : "");
        return `
        <article class="bob-pg__card">
          <div>
            <div class="bob-pg__card-top">
              <span class="bob-pg__journey">${esc(p.journey_label)}</span>
              <span class="${badgeClass(p.validation_level)}">${esc(p.validation_level)}</span>
            </div>
            <h3 class="bob-pg__title">${esc(p.title)}</h3>
            <p class="bob-pg__outcome">${esc(p.outcome || p.trigger)}</p>
            <div class="bob-pg__stats">
              <span>${p.total_steps} steps</span>
              <span>${p.agent_steps_count} agent</span>
              <span>${p.human_gates_count} human gates</span>
              <span>${p.skills.length} skills</span>
            </div>
            <div class="bob-pg__skills">${skillsHtml}</div>
          </div>
          <div class="bob-pg__card-foot">
            <span class="bob-pg__area-lbl">${esc(p.business_area)}</span>
            <button type="button" class="bob-pg__inspect" data-id="${esc(p.id)}">Inspect gates &amp; chain</button>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".bob-pg__skill[data-skill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.search = btn.dataset.skill;
        $("#pg-search").value = state.search;
        renderPlaybooks();
      });
    });
    grid.querySelectorAll(".bob-pg__inspect").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.id));
    });
  }

  function openModal(id) {
    const p = DATA.playbooks.find((x) => x.id === id);
    if (!p) return;
    const area = DATA.business_areas.find((a) => a.area === p.business_area);
    backdrop.querySelector("#pg-modal-journey").textContent = `${p.journey_label} · ${p.business_area} · ${p.validation_label}`;
    backdrop.querySelector("#pg-modal-title").textContent = p.title;

    const stepsHtml = p.steps.length
      ? `<ul class="bob-pg__steps">${p.steps
          .map(
            (st) => `
          <li class="bob-pg__step">
            <span class="bob-pg__step-num">${String(st.num).padStart(2, "0")}</span>
            <span><span class="bob-pg__badge ${
              st.actor === "HUMAN" ? "bob-pg__badge--human" : "bob-pg__badge--agent"
            }">${st.actor}</span></span>
            <span>${esc(st.text)}</span>
          </li>`
          )
          .join("")}</ul>`
      : '<p class="bob-pg__outcome">See playbook source note for structured steps.</p>';

    const ctxHtml = p.context_inputs.length
      ? `<ul style="margin:0;padding-left:1.1rem;">${p.context_inputs.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`
      : '<p class="bob-pg__outcome">Standard company/client context pack.</p>';

    const qgHtml = p.quality_gates.length
      ? `<ul style="margin:0;padding-left:1.1rem;">${p.quality_gates.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>`
      : '<p class="bob-pg__outcome">Governed by process rubric and human approval checkpoints.</p>';

    backdrop.querySelector("#pg-modal-body").innerHTML = `
      <div class="bob-pg-modal__sec">
        <h4>Trigger &amp; Outcome</h4>
        <p style="margin:0 0 0.35rem;"><strong>Trigger:</strong> ${esc(p.trigger || "On demand")}</p>
        <p style="margin:0;"><strong>Outcome:</strong> ${esc(p.outcome || "—")}</p>
      </div>
      <div class="bob-pg-modal__sec">
        <h4>Chained Skills (${p.skills.length})</h4>
        <div class="bob-pg__skills">${p.skills.map((sk) => `<span class="bob-pg__skill">${esc(sk)}</span>`).join("")}</div>
      </div>
      <div class="bob-pg-modal__sec">
        <h4>Step Sequence &amp; Human Approval Gates (${p.human_gates_count} human / ${p.agent_steps_count} agent)</h4>
        ${stepsHtml}
      </div>
      <div class="bob-pg-modal__sec">
        <h4>Required Vault Context</h4>
        ${ctxHtml}
      </div>
      <div class="bob-pg-modal__sec">
        <h4>Quality Gate Criteria</h4>
        ${qgHtml}
      </div>
      ${
        area
          ? `<div class="bob-pg-modal__sec">
        <h4>Area Validation Evidence (${esc(area.maturity_level)})</h4>
        <p style="margin:0 0 0.3rem;">${esc(area.evidence)}</p>
        <p style="margin:0;color:var(--pg-muted);"><strong>Boundary:</strong> ${esc(area.limit)}</p>
      </div>`
          : ""
      }
    `;
    backdrop.classList.add("is-open");
  }

  function renderAll() {
    renderAreas();
    renderPlaybooks();
  }

  renderAll();

  $("#pg-search").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderPlaybooks();
  });
  areaSel.addEventListener("change", (e) => {
    state.area = e.target.value;
    renderAll();
  });
  jSel.addEventListener("change", (e) => {
    state.journey = e.target.value;
    renderPlaybooks();
  });
  $("#pg-level").addEventListener("change", (e) => {
    state.level = e.target.value;
    renderPlaybooks();
  });
  $("#pg-reset").addEventListener("click", () => {
    state.search = "";
    state.area = "";
    state.journey = "";
    state.level = "";
    $("#pg-search").value = "";
    areaSel.value = "";
    jSel.value = "";
    $("#pg-level").value = "";
    renderAll();
  });

  backdrop.querySelector("#pg-modal-close").addEventListener("click", () => backdrop.classList.remove("is-open"));
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.classList.remove("is-open");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") backdrop.classList.remove("is-open");
  });
})();
