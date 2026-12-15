/* ==========================================================================
   Dashboard Charts, KPI Counters & Business Rule Automation Simulator
   ========================================================================== */

(function () {
  "use strict";

  /* Smooth KPI Number Counters */
  function initCounters() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.querySelectorAll(".js-counter").forEach((el) => {
      const target = parseInt(el.dataset.target || el.textContent, 10);
      if (Number.isNaN(target) || target <= 0) return;

      const duration = 500;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        el.textContent = String(Math.round(target * progress));
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  /* Responsive SVG Bar Chart (Rent Collected vs Expected) */
  function initRevenueChart() {
    const container = document.getElementById("revenue-chart");
    if (!container) return;

    const datasets = {
      "6m": [
        { label: "Jul", expected: 26200, collected: 25400 },
        { label: "Aug", expected: 26800, collected: 26100 },
        { label: "Sep", expected: 27400, collected: 27000 },
        { label: "Oct", expected: 27900, collected: 26450 },
        { label: "Nov", expected: 28450, collected: 27800 },
        { label: "Dec", expected: 28450, collected: 26800 }
      ],
      "12m": [
        { label: "Jan", expected: 23000, collected: 22400 },
        { label: "Feb", expected: 23500, collected: 23100 },
        { label: "Mar", expected: 24200, collected: 23800 },
        { label: "Apr", expected: 24800, collected: 24600 },
        { label: "May", expected: 25400, collected: 24900 },
        { label: "Jun", expected: 25900, collected: 25500 },
        { label: "Jul", expected: 26200, collected: 25400 },
        { label: "Aug", expected: 26800, collected: 26100 },
        { label: "Sep", expected: 27400, collected: 27000 },
        { label: "Oct", expected: 27900, collected: 26450 },
        { label: "Nov", expected: 28450, collected: 27800 },
        { label: "Dec", expected: 28450, collected: 26800 }
      ]
    };

    function render(rangeKey) {
      const data = datasets[rangeKey] || datasets["6m"];
      const width = 640;
      const height = 220;
      const padLeft = 48;
      const padBottom = 28;
      const padTop = 16;
      const plotW = width - padLeft - 16;
      const plotH = height - padTop - padBottom;
      const maxVal = Math.max(...data.map((d) => d.expected)) * 1.12;
      const groupW = plotW / data.length;
      const barW = Math.min(20, groupW * 0.34);

      const gridLines = [0, 0.25, 0.5, 0.75, 1]
        .map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          const val = Math.round((maxVal * ratio) / 1000);
          return `
            <line x1="${padLeft}" y1="${y}" x2="${width - 10}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" />
            <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">$${val}k</text>
          `;
        })
        .join("");

      const bars = data
        .map((d, i) => {
          const cx = padLeft + groupW * i + groupW / 2;
          const expH = (d.expected / maxVal) * plotH;
          const colH = (d.collected / maxVal) * plotH;
          const expY = padTop + plotH - expH;
          const colY = padTop + plotH - colH;

          return `
            <g>
              <rect x="${cx - barW - 2}" y="${expY}" width="${barW}" height="${expH}" rx="4" fill="#dbeafe">
                <title>${d.label} Expected: $${d.expected.toLocaleString()}</title>
              </rect>
              <rect x="${cx + 2}" y="${colY}" width="${barW}" height="${colH}" rx="4" fill="#2563eb">
                <title>${d.label} Collected: $${d.collected.toLocaleString()}</title>
              </rect>
              <text x="${cx}" y="${height - 8}" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${d.label}</text>
            </g>
          `;
        })
        .join("");

      container.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: auto;" role="img" aria-label="Monthly rent collection chart">
          ${gridLines}
          ${bars}
        </svg>
        <div style="display: flex; gap: 18px; justify-content: flex-end; font-size: 12px; color: var(--text-secondary); margin-top: 6px;">
          <span style="display: inline-flex; align-items: center; gap: 6px;">
            <span style="width: 10px; height: 10px; border-radius: 3px; background: #dbeafe;"></span> Expected
          </span>
          <span style="display: inline-flex; align-items: center; gap: 6px;">
            <span style="width: 10px; height: 10px; border-radius: 3px; background: #2563eb;"></span> Collected
          </span>
        </div>
      `;
    }

    document.querySelectorAll(".js-chart-range").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".js-chart-range").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        render(btn.dataset.range);
      });
    });

    render("6m");
  }

  /* Pure SVG Occupancy Donut */
  function initOccupancyDonut() {
    const el = document.getElementById("occupancy-donut");
    if (!el) return;

    const occupied = Number(el.dataset.occupied || 22);
    const vacant = Number(el.dataset.vacant || 1);
    const maint = Number(el.dataset.maintenance || 1);
    const total = Math.max(1, occupied + vacant + maint);

    const radius = 56;
    const circumference = 2 * Math.PI * radius;

    const segs = [
      { value: occupied, color: "#2563eb" },
      { value: vacant, color: "#0ea5e9" },
      { value: maint, color: "#f59e0b" }
    ];

    let offset = 0;
    const circles = segs
      .map((seg) => {
        const len = (seg.value / total) * circumference;
        const dash = `${len} ${circumference - len}`;
        const c = `<circle cx="72" cy="72" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="16" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 72 72)" />`;
        offset += len;
        return c;
      })
      .join("");

    const pct = ((occupied / total) * 100).toFixed(1);
    el.innerHTML = `
      <svg width="144" height="144" viewBox="0 0 144 144" role="img" aria-label="${pct}% occupancy rate">
        <circle cx="72" cy="72" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="16" />
        ${circles}
        <text x="72" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#0f172a">${pct}%</text>
        <text x="72" y="86" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">Occupied</text>
      </svg>
    `;
  }

  /* Automation Save & Simulator */
  function initAutomations() {
    const saveBtn = document.getElementById("save-automation-rules");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        window.RPMS?.showToast("Rules saved", "Portfolio business logic configuration updated.", "success");
      });
    }

    const simInputs = document.querySelectorAll(".js-sim-input");
    if (!simInputs.length) return;

    function updateSimulator() {
      const rent = Math.max(0, parseFloat(document.getElementById("sim-rent")?.value || "0") || 0);
      const daysLate = Math.max(0, parseInt(document.getElementById("sim-days-late")?.value || "0", 10) || 0);
      const graceDays = Math.max(0, parseInt(document.getElementById("rule-grace-days")?.value || "5", 10) || 0);
      const reminderDays = Math.max(0, parseInt(document.getElementById("rule-reminder-days")?.value || "3", 10) || 0);
      const latePct = Math.max(0, parseFloat(document.getElementById("rule-late-pct")?.value || "5") || 0);

      let actionText = "On Time / Current";
      let fee = 0;

      if (daysLate > graceDays) {
        actionText = `Late Fee Applied (${latePct}%)`;
        fee = rent * (latePct / 100);
      } else if (daysLate > 0) {
        actionText = `In Grace Period (${graceDays - daysLate}d left)`;
      } else if (reminderDays > 0) {
        actionText = `Reminder Queued (-${reminderDays}d)`;
      }

      const total = rent + fee;
      const actionEl = document.getElementById("sim-action");
      const feeEl = document.getElementById("sim-fee");
      const totalEl = document.getElementById("sim-total");

      if (actionEl) actionEl.textContent = actionText;
      if (feeEl) feeEl.textContent = `$${fee.toFixed(2)}`;
      if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    }

    simInputs.forEach((input) => input.addEventListener("input", updateSimulator));
    updateSimulator();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCounters();
    initRevenueChart();
    initOccupancyDonut();
    initAutomations();
  });
})();
