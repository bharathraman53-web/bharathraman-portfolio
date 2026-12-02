document.addEventListener("DOMContentLoaded", () => {
  initFooterYear();
  initHeaderScroll();
  initMobileNavigation();
  initActiveNavTracking();
});

/**
 * Sets the current year in the footer copyright notice.
 */
function initFooterYear() {
  const yearElement = document.getElementById("current-year");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
}

/**
 * Adds a subtle shadow to the sticky header when the page is scrolled.
 */
function initHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) {
    return;
  }

  const updateHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });
}

/**
 * Wires up the responsive mobile navigation toggle, link clicks, Escape key,
 * and outside clicks.
 */
function initMobileNavigation() {
  const toggleButton = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-navigation");

  if (!toggleButton || !primaryNav) {
    return;
  }

  const setMenuState = (isOpen) => {
    toggleButton.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
  };

  toggleButton.addEventListener("click", () => {
    const isExpanded = toggleButton.getAttribute("aria-expanded") === "true";
    setMenuState(!isExpanded);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
      setMenuState(false);
      toggleButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      primaryNav.classList.contains("is-open") &&
      !primaryNav.contains(event.target) &&
      !toggleButton.contains(event.target)
    ) {
      setMenuState(false);
    }
  });

  const desktopQuery = window.matchMedia("(min-width: 768px)");
  const handleViewportChange = (event) => {
    if (event.matches) {
      setMenuState(false);
    }
  };

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", handleViewportChange);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(handleViewportChange);
  }
}

/**
 * Highlights the active navigation link based on the visible section,
 * ensuring the final Contact section becomes active at the bottom of the page.
 */
function initActiveNavTracking() {
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) {
    return;
  }

  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("is-active", isMatch);
    });
  };

  const isAtPageBottom = () =>
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  const updateActiveSectionFromScroll = () => {
    if (isAtPageBottom()) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }

    const triggerY = window.innerHeight * 0.4;
    let activeSection = sections[0];

    for (const section of sections) {
      if (section.getBoundingClientRect().top <= triggerY) {
        activeSection = section;
      }
    }

    setActiveLink(activeSection.id);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isAtPageBottom()) {
          setActiveLink(sections[sections.length - 1].id);
          return;
        }

        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  updateActiveSectionFromScroll();
  window.addEventListener("scroll", updateActiveSectionFromScroll, { passive: true });
}
