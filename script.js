/* ===========================================================
   DESTINY AIRLINES — SCRIPT
   =========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initToasts();
  initMobileNav();
  initNavScrollSpy();
  initSearchTabs();
  initSearchForm();
  initTicketStatus();
  initStatCounters();
  initHeaderButtons();
});

/* -----------------------------------------------------------
   TOASTS — lightweight, non-blocking notifications
   ----------------------------------------------------------- */
function initToasts() {
  const stack = document.createElement("div");
  stack.className = "toast-stack";
  stack.setAttribute("aria-live", "polite");
  document.body.appendChild(stack);

  window.showToast = (message, type = "info", duration = 3500) => {
    const toast = document.createElement("div");
    toast.className = `toast${type !== "info" ? " " + type : ""}`;
    toast.textContent = message;
    stack.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("leaving");
      toast.addEventListener("animationend", () => toast.remove(), {
        once: true,
      });
    }, duration);
  };
}

/* -----------------------------------------------------------
   MOBILE NAV — hamburger toggle for small screens
   ----------------------------------------------------------- */
function initMobileNav() {
  const header = document.querySelector("header");
  const nav = document.querySelector("nav");
  if (!header || !nav) return;

  const toggle = document.createElement("button");
  toggle.className = "menu-toggle";
  toggle.setAttribute("aria-label", "Toggle navigation menu");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "primary-nav");
  toggle.innerHTML = "<span></span><span></span><span></span>";
  header.querySelector(".header-actions").insertAdjacentElement(
    "afterend",
    toggle
  );

  nav.id = "primary-nav";

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close menu after selecting a nav item on mobile
  nav.addEventListener("click", (e) => {
    if (e.target.classList.contains("nav-item") && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (
      nav.classList.contains("open") &&
      !nav.contains(e.target) &&
      !toggle.contains(e.target)
    ) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* -----------------------------------------------------------
   NAV — map each nav item to a section and enable click-to-scroll
   plus active-state scroll spy
   ----------------------------------------------------------- */
function initNavScrollSpy() {
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  if (!navItems.length) return;

  // Ensure each target section has an id to scroll to.
  const sectionMap = {
    Flight: document.querySelector(".hero"),
    "Flight Info": document.querySelector(".flight-info-section"),
    Destinations: document.querySelector(".destinations"),
    "Ticket Status": document.querySelector(".ticket-section"),
    Fleet: document.querySelector(".fleet-section"),
    Contact: document.querySelector("footer"),
  };

  const idFor = {
    Flight: "flight",
    "Flight Info": "flight-info",
    Destinations: "destinations",
    "Ticket Status": "ticket-status",
    Fleet: "fleet",
    Contact: "contact",
  };

  navItems.forEach((item) => {
    const label = item.textContent.trim();
    const section = sectionMap[label];
    if (!section) return;
    if (!section.id) section.id = idFor[label];

    item.addEventListener("click", () => {
      navItems.forEach((n) => n.classList.remove("active"));
      item.classList.add("active");
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Scroll spy: highlight nav item matching the section in view
  const sections = Object.values(sectionMap).filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const label = Object.keys(sectionMap).find(
            (key) => sectionMap[key] === entry.target
          );
          if (!label) return;
          navItems.forEach((n) =>
            n.classList.toggle("active", n.textContent.trim() === label)
          );
        }
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* -----------------------------------------------------------
   SEARCH TABS — One Way / Round Trip / Multi-City
   ----------------------------------------------------------- */
function initSearchTabs() {
  const tabs = Array.from(document.querySelectorAll(".stab"));
  const searchRow = document.querySelector(".search-row");
  if (!tabs.length || !searchRow) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      updateReturnField(tab.textContent.trim(), searchRow);
    });
  });
}

function updateReturnField(mode, searchRow) {
  let returnField = document.getElementById("return-field");

  if (mode === "Round Trip") {
    searchRow.classList.add("has-return");
    if (!returnField) {
      const departureField = document.querySelector(
        '.field input[type="date"]'
      ).closest(".field");

      returnField = document.createElement("div");
      returnField.className = "field";
      returnField.id = "return-field";
      returnField.innerHTML = `
        <label for="return-date">Return</label>
        <input type="date" id="return-date" />
      `;
      departureField.insertAdjacentElement("afterend", returnField);

      const returnInput = returnField.querySelector("input");
      const today = new Date().toISOString().split("T")[0];
      returnInput.min = today;
    }
  } else {
    searchRow.classList.remove("has-return");
    if (returnField) returnField.remove();
  }
}

/* -----------------------------------------------------------
   SEARCH FORM — validation + min date + swap + submit
   ----------------------------------------------------------- */
function initSearchForm() {
  const searchBox = document.querySelector(".search-box");
  if (!searchBox) return;

  const fromInput = searchBox.querySelector(
    '.field:nth-of-type(1) input, .field-from input'
  );
  const inputs = searchBox.querySelectorAll(".field input, .field select");
  const [fromField, toField, dateField] = Array.from(
    searchBox.querySelectorAll(".field")
  );
  const dateInput = searchBox.querySelector('input[type="date"]');
  const searchBtn = searchBox.querySelector(".btn-search");

  // Prevent picking a departure date in the past.
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.min = today;
  }

  if (!searchBtn) return;

  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    clearFieldErrors(searchBox);

    const origin = fromField?.querySelector("input");
    const destination = toField?.querySelector("input");
    const departure = dateField?.querySelector("input");
    const returnInput = document.getElementById("return-date");

    let hasError = false;

    if (!origin?.value.trim()) {
      markFieldError(origin, "Origin city is required.");
      hasError = true;
    }
    if (!destination?.value.trim()) {
      markFieldError(destination, "Destination is required.");
      hasError = true;
    }
    if (
      origin?.value.trim() &&
      destination?.value.trim() &&
      origin.value.trim().toLowerCase() === destination.value.trim().toLowerCase()
    ) {
      markFieldError(destination, "Destination must differ from origin.");
      hasError = true;
    }
    if (!departure?.value) {
      markFieldError(departure, "Pick a departure date.");
      hasError = true;
    }
    if (
      returnInput &&
      returnInput.value &&
      departure?.value &&
      returnInput.value < departure.value
    ) {
      markFieldError(returnInput, "Return must be after departure.");
      hasError = true;
    }

    if (hasError) {
      showToast("Please fix the highlighted fields.", "error");
      return;
    }

    const routeLabel = `${origin.value.trim()} → ${destination.value.trim()}`;
    showToast(`Searching flights: ${routeLabel} on ${formatDate(departure.value)}…`, "success");
    searchBtn.disabled = true;
    searchBtn.textContent = "Searching…";

    setTimeout(() => {
      searchBtn.disabled = false;
      searchBtn.textContent = "Search Flights";
      showToast(`Flights found for ${routeLabel}. Fares from the destinations below.`, "success", 4500);
      document.querySelector(".destinations")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 900);
  });
}

function markFieldError(inputEl, message) {
  if (!inputEl) return;
  const field = inputEl.closest(".field") || inputEl.parentElement;
  field.classList.add("field-error");

  let hint = field.querySelector(".field-hint");
  if (!hint) {
    hint = document.createElement("div");
    hint.className = "field-hint";
    field.appendChild(hint);
  }
  hint.textContent = message;
}

function clearFieldErrors(scope) {
  scope.querySelectorAll(".field-error").forEach((f) => {
    f.classList.remove("field-error");
    const hint = f.querySelector(".field-hint");
    if (hint) hint.remove();
  });
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* -----------------------------------------------------------
   TICKET STATUS — lookup with demo data + empty/error states
   ----------------------------------------------------------- */
const DEMO_BOOKING = {
  ref: "DA-290514",
  lastName: "gurung",
};

function initTicketStatus() {
  const panel = document.querySelector(".ticket-panel");
  if (!panel) return;

  const refInput = panel.querySelector('.ticket-input[placeholder^="Booking"]');
  const nameInput = panel.querySelector('.ticket-input[placeholder="Last Name"]');
  const checkBtn = panel.querySelector(".btn-check");
  const sample = panel.querySelector(".ticket-sample");

  if (!refInput || !nameInput || !checkBtn || !sample) return;

  // Status message element
  const statusMsg = document.createElement("div");
  statusMsg.className = "ticket-status-msg";
  panel.querySelector(".ticket-search-row").insertAdjacentElement(
    "afterend",
    statusMsg
  );

  // Hide the sample result until a search is made; show a helpful placeholder.
  sample.hidden = true;
  const placeholder = document.createElement("div");
  placeholder.className = "ticket-sample placeholder";
  placeholder.textContent =
    "Enter your booking reference and last name to view your flight status.";
  sample.insertAdjacentElement("afterend", placeholder);

  const runCheck = () => {
    const ref = refInput.value.trim().toUpperCase();
    const lastName = nameInput.value.trim().toLowerCase();

    refInput.classList.remove("field-error");
    nameInput.classList.remove("field-error");

    if (!ref || !lastName) {
      if (!ref) refInput.classList.add("field-error");
      if (!lastName) nameInput.classList.add("field-error");
      statusMsg.textContent = "Enter both a booking reference and last name.";
      statusMsg.className = "ticket-status-msg err";
      return;
    }

    const refPattern = /^DA-\d{6}$/;
    if (!refPattern.test(ref)) {
      refInput.classList.add("field-error");
      statusMsg.textContent = "Booking reference should look like DA-290514.";
      statusMsg.className = "ticket-status-msg err";
      return;
    }

    checkBtn.disabled = true;
    checkBtn.textContent = "Checking…";
    statusMsg.textContent = "";
    statusMsg.className = "ticket-status-msg";

    setTimeout(() => {
      checkBtn.disabled = false;
      checkBtn.textContent = "Check";

      if (ref === DEMO_BOOKING.ref && lastName === DEMO_BOOKING.lastName) {
        placeholder.hidden = true;
        sample.hidden = false;
        statusMsg.textContent = "Booking found — details below.";
        statusMsg.className = "ticket-status-msg ok";
      } else {
        placeholder.hidden = false;
        sample.hidden = true;
        statusMsg.textContent =
          "No booking found for those details. Try DA-290514 / Gurung to see a live demo.";
        statusMsg.className = "ticket-status-msg err";
      }
    }, 700);
  };

  checkBtn.addEventListener("click", (e) => {
    e.preventDefault();
    runCheck();
  });

  [refInput, nameInput].forEach((input) =>
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runCheck();
      }
    })
  );
}

/* -----------------------------------------------------------
   STAT COUNTERS — animate numbers up when scrolled into view
   ----------------------------------------------------------- */
function initStatCounters() {
  const stats = document.querySelectorAll(".stat-num");
  if (!stats.length) return;

  const parseStat = (text) => {
    const match = text.match(/^([\d.]+)(.*)$/);
    if (!match) return null;
    return { value: parseFloat(match[1]), suffix: match[2], decimals: match[1].includes(".") ? match[1].split(".")[1].length : 0 };
  };

  const animate = (el) => {
    const parsed = parseStat(el.textContent.trim());
    if (!parsed) return;
    const { value, suffix, decimals } = parsed;
    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = (value * eased).toFixed(decimals);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  stats.forEach((stat) => observer.observe(stat));
}

/* -----------------------------------------------------------
   HEADER BUTTONS — Login / Book Now
   ----------------------------------------------------------- */
function initHeaderButtons() {
  const loginBtn = document.querySelector(".btn-login");
  const bookBtn = document.querySelector(".btn-book");

  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      showToast("Login is coming soon. Check back shortly!", "info");
    });
  }

  if (bookBtn) {
    bookBtn.addEventListener("click", () => {
      document.querySelector(".search-box")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      document.querySelector('.field input[type="text"]')?.focus();
    });
  }

  // Footer social buttons — prevent dead-click confusion until wired to real links
  document.querySelectorAll(".social-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast("Social links are coming soon.", "info");
    });
  });
}
