/* ==========================================================================
   Property CRUD Views: Filtering, Sorting, Grid/Table Toggle, Tabs & Live Preview
   ========================================================================== */

(function () {
  "use strict";

  function initPropertyList() {
    const grid = document.getElementById("property-grid-view");
    const tableWrap = document.getElementById("property-table-view");
    const tableBody = document.getElementById("property-table-body");
    if (!grid || !tableWrap || !tableBody) return;

    const searchInput = document.getElementById("property-search");
    const typeSelect = document.getElementById("filter-type");
    const statusSelect = document.getElementById("filter-status");
    const sortSelect = document.getElementById("sort-properties");
    const countEl = document.getElementById("visible-property-count");
    const resetBtn = document.getElementById("reset-property-filters");
    const emptyState = document.getElementById("filter-empty-state");
    const emptyResetBtn = document.getElementById("empty-reset-btn");
    const viewBtns = document.querySelectorAll(".js-view-switch");

    const cards = Array.from(grid.querySelectorAll(".js-property-item"));
    let activeView = "grid";

    // Apply ?q= query parameter if navigated from topbar search
    const params = new URLSearchParams(window.location.search);
    if (params.get("q") && searchInput) {
      searchInput.value = params.get("q");
    }

    function syncTable(visibleCards) {
      tableBody.innerHTML = "";
      visibleCards.forEach((card) => {
        const titleLink = card.querySelector(".property-card__title a");
        const addressEl = card.querySelector(".property-card__address");
        const typeEl = card.querySelector(".property-card__type");
        const badgeEl = card.querySelector(".badge");
        const rentEl = card.querySelector(".stat-mini__value");
        const unitsEl = card.querySelectorAll(".stat-mini__value")[1];
        const editLink = card.querySelector('a[href*="/edit/"]');
        const deleteBtn = card.querySelector(".js-open-delete-modal");

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>
            <a href="${titleLink?.getAttribute("href") || "#"}" style="font-weight: 700; color: var(--slate-900);">${titleLink?.textContent || ""}</a>
            <div style="font-size: 12px; color: var(--text-muted);">${addressEl?.textContent || ""}</div>
          </td>
          <td>${typeEl?.textContent || ""}</td>
          <td class="tabular-nums"><strong>${rentEl?.textContent || "$0"}</strong></td>
          <td class="tabular-nums">${unitsEl?.textContent || "1"}</td>
          <td>${badgeEl ? badgeEl.outerHTML : ""}</td>
          <td style="text-align: right; white-space: nowrap;">
            <a href="${titleLink?.getAttribute("href") || "#"}" class="btn btn--ghost btn--sm">View</a>
            <a href="${editLink?.getAttribute("href") || "#"}" class="btn btn--secondary btn--sm">Edit</a>
            <button
              type="button"
              class="btn btn--danger-outline btn--sm js-open-delete-modal"
              data-delete-url="${deleteBtn?.dataset.deleteUrl || "#"}"
              data-property-name="${deleteBtn?.dataset.propertyName || ""}"
            >Delete</button>
          </td>
        `;
        tableBody.appendChild(tr);
      });
    }

    function applyFiltersAndSort() {
      const q = (searchInput?.value || "").trim().toLowerCase();
      const type = typeSelect?.value || "all";
      const status = statusSelect?.value || "all";
      const sort = sortSelect?.value || "default";

      const visible = cards.filter((card) => {
        const matchesQuery =
          !q ||
          (card.dataset.name || "").includes(q) ||
          (card.dataset.address || "").includes(q);
        const matchesType = type === "all" || card.dataset.type === type;
        const matchesStatus = status === "all" || card.dataset.status === status;
        const show = matchesQuery && matchesType && matchesStatus;
        card.style.display = show ? "" : "none";
        return show;
      });

      const sorted = [...visible].sort((a, b) => {
        if (sort === "rent-desc") return Number(b.dataset.rent) - Number(a.dataset.rent);
        if (sort === "rent-asc") return Number(a.dataset.rent) - Number(b.dataset.rent);
        if (sort === "name-asc") return (a.dataset.name || "").localeCompare(b.dataset.name || "");
        return 0;
      });

      sorted.forEach((card) => grid.appendChild(card));
      syncTable(sorted);

      if (countEl) countEl.textContent = String(sorted.length);
      const hasActiveFilter = Boolean(q || type !== "all" || status !== "all" || sort !== "default");
      if (resetBtn) resetBtn.style.display = hasActiveFilter ? "inline-flex" : "none";

      const isEmpty = sorted.length === 0;
      if (emptyState) emptyState.hidden = !isEmpty;
      grid.hidden = isEmpty || activeView !== "grid";
      tableWrap.hidden = isEmpty || activeView !== "table";
    }

    function resetAll() {
      if (searchInput) searchInput.value = "";
      if (typeSelect) typeSelect.value = "all";
      if (statusSelect) statusSelect.value = "all";
      if (sortSelect) sortSelect.value = "default";
      applyFiltersAndSort();
    }

    [searchInput, typeSelect, statusSelect, sortSelect].forEach((el) => {
      if (el) el.addEventListener("input", applyFiltersAndSort);
    });

    if (resetBtn) resetBtn.addEventListener("click", resetAll);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAll);

    viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeView = btn.dataset.view;
        viewBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        applyFiltersAndSort();
      });
    });

    applyFiltersAndSort();
  }

  /* Accessible Detail Tabs */
  function initTabs() {
    const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
    if (!tabButtons.length) return;

    function activateTab(btn) {
      const targetId = btn.dataset.tabTarget;
      tabButtons.forEach((tab) => {
        const selected = tab === btn;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      document.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === targetId);
      });
    }

    tabButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => activateTab(btn));
      btn.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          const next = tabButtons[(idx + 1) % tabButtons.length];
          next.focus();
          activateTab(next);
        } else if (event.key === "ArrowLeft") {
          const prev = tabButtons[(idx - 1 + tabButtons.length) % tabButtons.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });
  }

  /* Property Form Live Yield & Photo Preview */
  function initPropertyForm() {
    const form = document.getElementById("property-form");
    if (!form) return;

    const nameInput = document.getElementById("id_name");
    const addressInput = document.getElementById("id_address");
    const statusInput = document.getElementById("id_status");
    const rentInput = document.getElementById("id_monthly_rent");
    const unitsInput = document.getElementById("id_units");
    const imageInput = document.getElementById("id_image");
    const previewBox = document.getElementById("image-preview-box");

    const sumName = document.getElementById("summary-name");
    const sumAddress = document.getElementById("summary-address");
    const sumBadge = document.getElementById("summary-status-badge");
    const sumMonthly = document.getElementById("summary-monthly");
    const sumAnnual = document.getElementById("summary-annual");
    const sumLateFee = document.getElementById("summary-late-fee");
    const sumUnits = document.getElementById("summary-units");

    let isDirty = false;
    let isSubmitting = false;

    function formatMoney(val) {
      return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function updateSummary() {
      const rent = Math.max(0, parseFloat(rentInput?.value || "0") || 0);
      const units = Math.max(1, parseInt(unitsInput?.value || "1", 10) || 1);
      const status = statusInput?.value || "occupied";

      if (sumName) sumName.textContent = nameInput?.value.trim() || "Untitled Property";
      if (sumAddress) sumAddress.textContent = addressInput?.value.trim() || "Address not entered yet";
      if (sumMonthly) sumMonthly.textContent = formatMoney(rent);
      if (sumAnnual) sumAnnual.textContent = formatMoney(rent * 12);
      if (sumLateFee) sumLateFee.textContent = formatMoney(rent * 0.05);
      if (sumUnits) sumUnits.textContent = String(units);

      if (sumBadge) {
        sumBadge.className = "badge";
        if (status === "occupied") {
          sumBadge.classList.add("badge--success");
          sumBadge.textContent = "Occupied";
        } else if (status === "vacant") {
          sumBadge.classList.add("badge--blue");
          sumBadge.textContent = "Vacant";
        } else {
          sumBadge.classList.add("badge--warning");
          sumBadge.textContent = "Maintenance";
        }
      }
    }

    form.querySelectorAll(".js-live-summary").forEach((el) => {
      el.addEventListener("input", updateSummary);
      el.addEventListener("change", updateSummary);
    });

    if (imageInput && previewBox) {
      imageInput.addEventListener("change", () => {
        const file = imageInput.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          previewBox.innerHTML = `<img src="${e.target.result}" alt="Selected property preview">`;
        };
        reader.readAsDataURL(file);
      });
    }

    form.addEventListener("input", () => {
      isDirty = true;
    });
    form.addEventListener("submit", () => {
      isSubmitting = true;
    });
    window.addEventListener("beforeunload", (event) => {
      if (isDirty && !isSubmitting) {
        event.preventDefault();
        event.returnValue = "";
      }
    });

    updateSummary();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPropertyList();
    initTabs();
    initPropertyForm();
  });
})();
