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

document.querySelectorAll('form.form').forEach(form => {
  const details = form.querySelector('textarea');
  const phone = form.querySelector('input[type=tel]');
  const boxes = [...form.querySelectorAll('[name="Requested Services[]"]')];
  const upload = form.querySelector('.photo-upload-section');
  if (upload) {

    const noPhoto = upload.querySelector('[name="No photo available"]');
    const sync = () => {
      const required = !noPhoto?.checked && !upload.querySelector('.filepond--root');
      for (const input of upload.querySelectorAll('input[type=file]')) {
        if (input.required !== required) input.required = required;
      }
    };
    noPhoto?.addEventListener('change', () => {
      sync();
      const message = form.querySelector('.form-message');
      if (message?.textContent.includes('photo')) {
        message.textContent = '';
        message.classList.remove('show','error');
      }
    });
    new MutationObserver(sync).observe(upload, {childList:true, subtree:true, attributes:true, attributeFilter:['required']});
    sync();
  }
  function validate() {
    const street = form.elements.namedItem('Property Address');
    const town = form.elements.namedItem('Property town');
    const address = street.value.trim().replace(/\s+/g,' ');
    const road = address.replace(/^\d+[a-z]?(?:-\d+[a-z]?)?\s+/i,'').split(/,|\s+(?:apt\.?|unit|suite|#)\s*/i)[0].trim();
    const suffix = /^(?:st|street|rd|road|dr|drive|ln|lane|ave|avenue|blvd|boulevard|way|pl|place|ct|court|cir|circle|ter|terrace|hwy|highway|pkwy|parkway|trl|trail|tpke|turnpike|route|rte|main|unknown|test|none|tbd|na)\.?$/i;
    const complete = address !== road && /^\d+[a-z]?(?:-\d+[a-z]?)?\s+/i.test(address) &&
      /[a-z]{2}/i.test(road) && !suffix.test(road) &&
      (/^\S+\s+\S+/.test(road) || /^(broadway|esplanade)$/i.test(road));
    street.setCustomValidity(address && !complete ? 'Enter the building number and full street name, for example 125 Maple Street.' : '');
    const city = town.value.trim();
    town.setCustomValidity(city && (!/^[a-z][a-z .’-]{2,}$/i.test(city) || !/[a-z]{3}/i.test(city) || /^(test|none|unknown|tbd|town|city|Connecticut)$/i.test(city)) ? 'Enter the full name of the property town.' : '');
    const description = details.value.trim().replace(/\s+/g,' ');
    const words = description.toLowerCase().match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/g) || [];
    const readable = words.filter(word => /[aeiouy]/i.test(word) && !/(.)\1{3}|[bcdfghjklmnpqrstvwxz]{6}/i.test(word) && word.length < 24);
    const enough = readable.length >= 3 && !words.some(word => /^[a-z]{30,}$/i.test(word)) && description.length >= 25 && words.length >= 5 && new Set(words).size >= 4 && /[a-z]{3}/i.test(description);
    details.setCustomValidity(details.value && !enough ? 'Describe the surface and location in at least five words and 25 characters. Example: Moss covers the back of my roof.' : '');
    phone.setCustomValidity(phone.value && !/^(1)?[0-9]{10}$/.test(phone.value.replace(/[+().\s-]/g,'')) ? 'Enter a 10-digit phone number including the area code.' : '');
    if (boxes.length) boxes[0].setCustomValidity(boxes.some(b => b.checked) ? '' : 'Choose at least one service.');
  }
  validate();
  form.addEventListener('input', validate);
  form.addEventListener('change', validate);
  form.addEventListener('submit', e => {
    validate();
    if (!form.reportValidity()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!upload || upload.querySelector('[name="No photo available"]')?.checked) return;
    const pond = upload.querySelector('.filepond--root');
    const count = pond ? pond.querySelectorAll('.filepond--item:not([data-filepond-item-state*="error"])').length : upload.querySelector('input[type=file]')?.files.length;
    const pending = pond && [...pond.querySelectorAll('.filepond--item')].some(item => /busy|loading|processing$|error|queued/.test(item.dataset.filepondItemState || ''));
    if (!count || pending || !pond) {
      e.preventDefault(); e.stopImmediatePropagation();
      const msg = form.querySelector('.form-message');
      msg.textContent = !count ? 'Attach a photo or check “I don’t have a photo right now.”' : 'Wait for the upload to finish or remove the file and check the box to continue without a photo.';
      msg.classList.add('show','error');
      upload.scrollIntoView({block:'center'});
    }
  },true);
});

// Display the membership badge on legacy pages that share this script and footer.
document.addEventListener("DOMContentLoaded",()=>{const footer=document.querySelector("footer");if(footer&&!footer.querySelector(".chamber-footer"))footer.insertAdjacentHTML("beforeend","<div class=\"container chamber-footer\" style=\"text-align:center;margin:1.25rem auto 0\"><a href=\"https://www.wethersfieldchamber.com/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Proud member of the Wethersfield Chamber of Commerce – visit the Chamber\" style=\"display:inline-flex;align-items:center;gap:.75rem;flex-wrap:wrap;justify-content:center\"><img src=\"/images/wethersfield-chamber-proud-member.webp\" alt=\"Proud member of the Wethersfield Chamber of Commerce\" width=\"600\" height=\"248\" loading=\"lazy\" decoding=\"async\" style=\"width:200px;height:auto;max-width:100%\"><span style=\"text-decoration:underline;text-underline-offset:.2em\">Wethersfield Chamber of Commerce</span></a></div>");});
