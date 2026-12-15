/* ==========================================================================
   Core Application Shell, Accessibility, Modals, Toasts & Form Validation
   ========================================================================== */

(function () {
  "use strict";

  const RPMS = (window.RPMS = window.RPMS || {});

  /**
   * Display a non-blocking toast notification.
   */
  RPMS.showToast = function showToast(title, message, variant = "info", durationMs = 4000) {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;

    const toast = document.createElement("div");
    toast.className = `toast toast--${variant}`;
    toast.setAttribute("role", "status");

    const content = document.createElement("div");
    content.className = "toast__content";

    if (title) {
      const titleEl = document.createElement("div");
      titleEl.className = "toast__title";
      titleEl.textContent = title;
      content.appendChild(titleEl);
    }

    if (message) {
      const msgEl = document.createElement("div");
      msgEl.textContent = message;
      content.appendChild(msgEl);
    }

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast__close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = "&times;";
    closeBtn.addEventListener("click", () => toast.remove());

    toast.appendChild(content);
    toast.appendChild(closeBtn);
    stack.appendChild(toast);

    if (durationMs > 0) {
      window.setTimeout(() => {
        if (toast.isConnected) toast.remove();
      }, durationMs);
    }
  };

  /* Mobile Sidebar Drawer */
  function initSidebar() {
    const sidebar = document.getElementById("app-sidebar");
    const toggle = document.getElementById("sidebar-toggle");
    const backdrop = document.getElementById("sidebar-backdrop");
    if (!sidebar || !toggle || !backdrop) return;

    function setOpen(open) {
      sidebar.classList.toggle("is-open", open);
      backdrop.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }

    toggle.addEventListener("click", () => {
      setOpen(!sidebar.classList.contains("is-open"));
    });

    backdrop.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* Accessible Dropdown Menus */
  function initDropdowns() {
    const dropdowns = document.querySelectorAll("[data-dropdown]");
    if (!dropdowns.length) return;

    function closeAll(except = null) {
      dropdowns.forEach((dd) => {
        if (dd === except) return;
        const menu = dd.querySelector(".dropdown__menu");
        const btn = dd.querySelector("[data-dropdown-toggle]");
        if (menu) menu.classList.remove("is-open");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }

    dropdowns.forEach((dd) => {
      const btn = dd.querySelector("[data-dropdown-toggle]");
      const menu = dd.querySelector(".dropdown__menu");
      if (!btn || !menu) return;

      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = !menu.classList.contains("is-open");
        closeAll(dd);
        menu.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.addEventListener("click", () => closeAll());
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeAll();
    });
  }

  /* Global Search Shortcut ('/' or Ctrl/Cmd+K) */
  function initGlobalSearch() {
    const globalSearch = document.getElementById("global-search");
    if (!globalSearch) return;

    document.addEventListener("keydown", (event) => {
      const activeTag = document.activeElement?.tagName;
      const isTyping = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";
      if ((event.key === "/" && !isTyping) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        globalSearch.focus();
        globalSearch.select();
      }
    });

    globalSearch.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        const query = globalSearch.value.trim();
        const localSearch = document.getElementById("property-search");
        if (localSearch) {
          localSearch.value = query;
          localSearch.dispatchEvent(new Event("input", { bubbles: true }));
        } else if (query) {
          const baseUrl = globalSearch.dataset.propertiesUrl || "/properties/";
          window.location.href = `${baseUrl}?q=${encodeURIComponent(query)}`;
        }
      }
    });
  }

  /* Global Delete Property Modal */
  function initDeleteModal() {
    const backdrop = document.getElementById("delete-modal");
    const targetLabel = document.getElementById("delete-modal-target");
    const form = document.getElementById("delete-modal-form");
    if (!backdrop || !targetLabel || !form) return;

    let lastTrigger = null;

    function openModal(deleteUrl, propertyName, trigger) {
      lastTrigger = trigger || null;
      targetLabel.textContent = propertyName || "this property";
      form.setAttribute("action", deleteUrl || "#");
      backdrop.hidden = false;
      backdrop.classList.add("is-open");
      const cancelBtn = backdrop.querySelector("[data-modal-close]");
      if (cancelBtn) cancelBtn.focus();
    }

    function closeModal() {
      backdrop.classList.remove("is-open");
      backdrop.hidden = true;
      if (lastTrigger) lastTrigger.focus();
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest(".js-open-delete-modal");
      if (trigger) {
        openModal(trigger.dataset.deleteUrl, trigger.dataset.propertyName, trigger);
        return;
      }
      if (event.target.closest("[data-modal-close]") || event.target === backdrop) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && backdrop.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  /* Reusable Client-Side Form Validation */
  function validateField(field) {
    const container = field.closest(".form-field");
    const errorEl = container ? container.querySelector(".form-error") : null;
    let valid = field.checkValidity();

    if (valid && field.dataset.match) {
      const other = document.getElementById(field.dataset.match);
      if (other && field.value !== other.value) {
        valid = false;
      }
    }

    field.classList.toggle("is-invalid", !valid);
    if (container) container.classList.toggle("has-error", !valid);
    if (errorEl) errorEl.classList.toggle("is-visible", !valid);
    return valid;
  }

  function initFormValidation() {
    document.querySelectorAll(".js-validate-form").forEach((form) => {
      const fields = form.querySelectorAll("input, select, textarea");

      fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
          if (field.classList.contains("is-invalid")) {
            validateField(field);
          }
        });
      });

      form.addEventListener("submit", (event) => {
        let allValid = true;
        let firstInvalid = null;

        fields.forEach((field) => {
          if (!validateField(field)) {
            allValid = false;
            if (!firstInvalid) firstInvalid = field;
          }
        });

        if (!allValid) {
          event.preventDefault();
          if (firstInvalid) firstInvalid.focus();
          RPMS.showToast("Check highlighted fields", "Please fix the validation errors before submitting.", "warning");
        }
      });
    });
  }

  /* Preference & Automation Toggles (Profile, Dashboard & Property Detail) */
  function bindToggleGroup(selector, storagePrefix, onChangeToast) {
    document.querySelectorAll(selector).forEach((toggle) => {
      const dataKey = toggle.dataset.pref || toggle.dataset.rule;
      if (!dataKey) return;
      const key = `${storagePrefix}${dataKey}`;
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        toggle.checked = saved === "true";
      }
      toggle.addEventListener("change", () => {
        localStorage.setItem(key, String(toggle.checked));
        onChangeToast(toggle.checked, dataKey);
      });
    });
  }

  function initPreferenceToggles() {
    bindToggleGroup(".js-pref-toggle", "rpms_pref_", (checked) => {
      RPMS.showToast(
        "Preference updated",
        `${checked ? "Enabled" : "Paused"} notification setting.`,
        "success",
        2500
      );
    });

    bindToggleGroup(".js-automation-toggle", "rpms_rule_", (checked, ruleKey) => {
      RPMS.showToast(
        "Automation rule updated",
        `${checked ? "Activated" : "Paused"} rule (${ruleKey.replace(/_/g, " ")}).`,
        "info",
        2600
      );
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSidebar();
    initDropdowns();
    initGlobalSearch();
    initDeleteModal();
    initFormValidation();
    initPreferenceToggles();
  });
})();
