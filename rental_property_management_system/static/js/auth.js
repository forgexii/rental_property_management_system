/* ==========================================================================
   Authentication Interactions (Password Visibility & Strength Meter)
   ========================================================================== */

(function () {
  "use strict";

  function initPasswordToggles() {
    document.querySelectorAll(".js-toggle-password").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;

        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.setAttribute("aria-pressed", String(!showing));
        btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
      });
    });
  }

  function evaluateStrength(password) {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }

  function initPasswordStrength() {
    const input = document.querySelector(".js-password-strength");
    const fill = document.getElementById("password-meter-fill");
    const label = document.getElementById("password-meter-label");
    if (!input || !fill || !label) return;

    const levels = [
      { width: "0%", color: "var(--slate-300)", text: "Use 8+ characters with numbers and symbols" },
      { width: "25%", color: "var(--danger-500)", text: "Weak — add uppercase letters & digits" },
      { width: "50%", color: "var(--warning-500)", text: "Fair — add a symbol for better security" },
      { width: "75%", color: "var(--blue-500)", text: "Good password strength" },
      { width: "100%", color: "var(--success-500)", text: "Strong password" }
    ];

    input.addEventListener("input", () => {
      const score = input.value ? evaluateStrength(input.value) : 0;
      const level = levels[score];
      fill.style.width = level.width;
      fill.style.backgroundColor = level.color;
      label.textContent = level.text;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPasswordToggles();
    initPasswordStrength();
  });
})();
