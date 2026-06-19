const storageKey = "emoove_cookie_consent_v1";

const ready = (callback) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback);
    return;
  }

  callback();
};

ready(() => {
  setupMobileNavigation();
  markActiveNavigation();
  setupHeroVideo();
  setupRevealAnimations();
  setupFaqAccordion();
  setupCookieConsent();
  setupContactForm();
});

function setupMobileNavigation() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".mobile-toggle");
  const menu = document.querySelector(".nav-menu");

  if (!header || !toggle || !menu) {
    return;
  }

  const setOpen = (isOpen) => {
    header.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
    document.body.classList.toggle("nav-open", isOpen);
  };

  toggle.addEventListener("click", () => {
    setOpen(!header.classList.contains("is-open"));
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (header.classList.contains("is-open") && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });

  const desktopQuery = window.matchMedia("(min-width: 768px)");
  const closeOnDesktop = () => {
    if (desktopQuery.matches) {
      setOpen(false);
    }
  };

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", closeOnDesktop);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(closeOnDesktop);
  }
}

function markActiveNavigation() {
  const current = getCurrentPageName();
  const links = document.querySelectorAll(".nav-link");

  links.forEach((link) => {
    const href = link.getAttribute("href") || "";
    const page = href.split("/").pop() || "index.html";
    const normalized = page === "" ? "index.html" : page;

    if (normalized === current || (current === "" && normalized === "index.html")) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });
}

function getCurrentPageName() {
  const page = window.location.pathname.split("/").pop();
  return page || "index.html";
}

function setupHeroVideo() {
  const video = document.getElementById("homeHeroVideo");
  const hero = video?.closest(".cinematic-hero");

  if (!video || !hero) {
    return;
  }

  const markVideoFallback = () => {
    hero.classList.add("video-error");
  };

  video.muted = true;
  video.playsInline = true;

  video.addEventListener("error", markVideoFallback);
  video.addEventListener("stalled", markVideoFallback);
  video.addEventListener("canplay", () => {
    hero.classList.remove("video-error");
  });

  const playAttempt = video.play();

  if (playAttempt && typeof playAttempt.catch === "function") {
    playAttempt.catch(markVideoFallback);
  }
}

function setupRevealAnimations() {
  const elements = document.querySelectorAll(".reveal");

  if (!elements.length) {
    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  elements.forEach((element) => observer.observe(element));
}

function setupFaqAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");

    if (!button || !answer) {
      return;
    }

    button.setAttribute("aria-expanded", "false");
    answer.setAttribute("aria-hidden", "true");

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      faqItems.forEach((otherItem) => closeFaqItem(otherItem));

      if (!isOpen) {
        item.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
        answer.setAttribute("aria-hidden", "false");
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });
}

function closeFaqItem(item) {
  const button = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");

  item.classList.remove("is-open");

  if (button) {
    button.setAttribute("aria-expanded", "false");
  }

  if (answer) {
    answer.setAttribute("aria-hidden", "true");
    answer.style.maxHeight = "0px";
  }
}

function setupCookieConsent() {
  const existingChoice = localStorage.getItem(storageKey);

  if (existingChoice) {
    return;
  }

  const banner = document.createElement("section");
  banner.className = "cookie-banner";
  banner.setAttribute("aria-label", "Gestion des cookies");
  banner.innerHTML = `
    <p>
      Nous utilisons des cookies pour améliorer votre expérience, analyser le trafic et personnaliser le contenu.
      <a class="text-link" href="politique-confidentialite.html">Politique de confidentialité</a>
    </p>
    <div class="cookie-actions">
      <button type="button" data-cookie-action="accept">Accepter</button>
      <button type="button" data-cookie-action="reject">Refuser</button>
      <button type="button" data-cookie-action="manage">Gérer mes préférences</button>
    </div>
  `;

  const panel = document.createElement("section");
  panel.className = "preferences-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Préférences de cookies");
  panel.innerHTML = `
    <div class="preferences-dialog" role="dialog" aria-modal="true" aria-labelledby="cookie-title">
      <h2 id="cookie-title">Préférences de cookies</h2>
      <p class="lead">Choisissez les cookies que vous souhaitez autoriser pour eMOOVe.</p>
      <label class="preference-option">
        <span><strong>Cookies nécessaires</strong><span>Indispensables au fonctionnement du site.</span></span>
        <input type="checkbox" checked disabled />
      </label>
      <label class="preference-option">
        <span><strong>Analyse du trafic</strong><span>Aide à comprendre les pages consultées.</span></span>
        <input type="checkbox" data-pref="analytics" />
      </label>
      <label class="preference-option">
        <span><strong>Personnalisation</strong><span>Permet d'améliorer les contenus proposés.</span></span>
        <input type="checkbox" data-pref="personalization" />
      </label>
      <div class="cookie-actions">
        <button type="button" data-cookie-action="save">Enregistrer</button>
        <button type="button" data-cookie-action="close">Fermer</button>
      </div>
    </div>
  `;

  document.body.append(banner, panel);

  banner.addEventListener("click", (event) => {
    const action = event.target.dataset.cookieAction;

    if (action === "accept") {
      saveCookieChoice({ necessary: true, analytics: true, personalization: true });
      banner.hidden = true;
    }

    if (action === "reject") {
      saveCookieChoice({ necessary: true, analytics: false, personalization: false });
      banner.hidden = true;
    }

    if (action === "manage") {
      panel.hidden = false;
      panel.querySelector("[data-pref='analytics']")?.focus();
    }
  });

  panel.addEventListener("click", (event) => {
    const action = event.target.dataset.cookieAction;

    if (action === "close") {
      panel.hidden = true;
    }

    if (action === "save") {
      const analytics = panel.querySelector("[data-pref='analytics']")?.checked || false;
      const personalization = panel.querySelector("[data-pref='personalization']")?.checked || false;
      saveCookieChoice({ necessary: true, analytics, personalization });
      panel.hidden = true;
      banner.hidden = true;
    }

    if (event.target === panel) {
      panel.hidden = true;
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      panel.hidden = true;
    }
  });
}

function saveCookieChoice(choice) {
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      ...choice,
      savedAt: new Date().toISOString(),
    }),
  );
}

function setupContactForm() {
  const form = document.querySelector("[data-contact-form]");
  const message = document.querySelector("[data-form-message]");

  if (!form || !message) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.textContent = "Merci, votre message est prêt à être transmis au support eMOOVe.";
    form.reset();
  });
}
