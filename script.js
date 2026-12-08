document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu");
  const navLinks = document.querySelector(".navlinks");

  if (menuButton && navLinks) {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      const isOpen = navLinks.classList.contains("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuButton.setAttribute("aria-label", "Open menu");
        navLinks.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  const slider = document.querySelector("#slider");
  const beforeWrap = document.querySelector("#beforeWrap");

  if (slider && beforeWrap) {
    const updateComparison = () => {
      beforeWrap.style.width = `${slider.value}%`;
    };

    slider.addEventListener("input", updateComparison);
    updateComparison();
  }
});


document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".compare").forEach((compare) => {
    const slider = compare.querySelector(".compare-slider, #slider");
    const wrap = compare.querySelector(".before-wrap, #beforeWrap");
    if (slider && wrap) {
      const update = () => { wrap.style.width = `${slider.value}%`; };
      slider.addEventListener("input", update);
      update();
    }
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="tel:"], a[href^="sms:"]');
    if (!link || typeof gtag !== "function") return;
    gtag("event", link.protocol === "tel:" ? "phone_click" : "sms_click", {
      event_category: "contact"
    });
  });

  // Keep Web3Forms' native POST and upload handling intact.
  const key = "quote-return";
  if (/^\/thank-you(?:\.html)?\/?$/.test(location.pathname)) {
    const token = location.hash.slice(1);
    try {
      const pending = JSON.parse(sessionStorage.getItem(key));
      if (token && pending?.token === token) {
        sessionStorage.removeItem(key);
        history.replaceState(null, "", location.pathname + location.search);
        if (Date.now() < pending.expires && typeof gtag === "function") {
          gtag("event", "generate_lead", {event_label: "website_quote_form"});
        }
      }
    } catch { /* Storage may be disabled. */ }
  }

  window.addEventListener("submit", (event) => {
    if (event.defaultPrevented || !event.target.matches(".quote-track, #quoteForm")) return;
    const redirect = event.target.elements.namedItem("redirect");
    if (!redirect) return;
    try {
      const token = crypto.randomUUID();
      sessionStorage.setItem(key, JSON.stringify({token, expires: Date.now() + 1800000}));
      redirect.value = redirect.value.split("#")[0] + "#" + token;
    } catch { /* Leave the original redirect usable. */ }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("#quoteForm").forEach((form) => {
    const serviceBoxes = form.querySelectorAll('input[name="Requested Services[]"]');
    const fileInput = form.querySelector('input[name="attachment"]');
    const message = form.querySelector(".form-message");

    form.addEventListener("submit", (event) => {
      const hasService = Array.from(serviceBoxes).some((box) => box.checked);

      if (!hasService) {
        event.preventDefault();
        if (message) {
          message.textContent = "Please select at least one service.";
          message.classList.add("show", "error");
        }
        const selector = form.querySelector(".service-selector");
        if (selector) selector.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      if (fileInput && fileInput.files.length > 5) {
        event.preventDefault();
        if (message) {
          message.textContent = "Please select no more than 5 photos.";
          message.classList.add("show", "error");
        }
        return;
      }

      if (fileInput) {
        const oversized = Array.from(fileInput.files).some(
          (file) => file.size > 5 * 1024 * 1024
        );
        if (oversized) {
          event.preventDefault();
          if (message) {
            message.textContent = "Each photo must be 5 MB or smaller.";
            message.classList.add("show", "error");
          }
          return;
        }
      }

      if (message) {
        message.textContent = "Sending your quote request...";
        message.classList.remove("error");
        message.classList.add("show");
      }
    });

    serviceBoxes.forEach((box) => {
      box.addEventListener("change", () => {
        if (message && Array.from(serviceBoxes).some((item) => item.checked)) {
          message.textContent = "";
          message.classList.remove("show", "error");
        }
      });
    });
  });
});


document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".gallery-compare").forEach((compare) => {
    const slider = compare.querySelector(".compare-slider");
    const beforeWrap = compare.querySelector(".before-wrap");
    const handle = compare.querySelector(".compare-handle");
    const beforeImage = compare.querySelector(".before-image");

    const update = () => {
      const value = slider.value;
      beforeWrap.style.width = `${value}%`;
      handle.style.left = `${value}%`;
      if (beforeImage) beforeImage.style.width = `${compare.clientWidth}px`;
    };

    slider.addEventListener("input", update);
    window.addEventListener("resize", update);
    update();
  });

  const filters = document.querySelectorAll(".gallery-filter");
  const projects = document.querySelectorAll(".project-card[data-category]");

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      const filter = button.dataset.filter;

      projects.forEach((project) => {
        const categories = project.dataset.category.split(" ");
        project.hidden = filter !== "all" && !categories.includes(filter);
      });
    });
  });
});
