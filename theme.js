(function () {
  var THEME_KEY = "site-theme";
  var A11Y_KEY = "site-a11y";
  var body = document.body;

  if (!body) {
    return;
  }

  var themeButton = document.querySelector("[data-toggle-theme]");
  var a11yButton = document.querySelector("[data-toggle-a11y]");
  var printButton = document.querySelector("[data-print-page]");
  var backToTopButton = document.querySelector("[data-back-to-top]");
  var sectionNav = document.querySelector("[data-section-nav]");
  var siteHeader = document.querySelector(".site-header");

  function setupRevealAnimations() {
    var revealTargets = Array.prototype.slice.call(
        document.querySelectorAll(
        ".hero-cover-content, .hero-copy, .hero-visual, .page-banner .banner-copy, .page-banner .banner-visual, .page-section .section-heading, .page-section .panel, .page-section .content-card, .page-section .mini-card, .page-section .table-card, .page-section .image-note, .page-section .media-card, .page-section .example-card, .page-section .spotlight-card, .page-section .topic-block, .page-section .topic-summary"
      )
    ).filter(function (element, index, items) {
      return items.indexOf(element) === index;
    });

    if (revealTargets.length === 0) {
      return;
    }

    revealTargets.forEach(function (element, index) {
      element.classList.add("reveal-on-scroll");
      element.style.setProperty("--reveal-delay", (index % 4) * 0.08 + "s");
    });

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealTargets.forEach(function (element) {
        element.classList.add("is-visible");
      });
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    revealTargets.forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  function applyTheme(isDark) {
    body.classList.toggle("dark-theme", isDark);
    if (themeButton) {
      themeButton.classList.toggle("is-active", isDark);
      themeButton.setAttribute("aria-pressed", String(isDark));
      themeButton.setAttribute("aria-label", isDark ? "Переключить светлую тему" : "Переключить темную тему");
      themeButton.setAttribute("title", isDark ? "Светлая тема" : "Темная тема");
    }
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  }

  function applyA11y(isEnabled) {
    body.classList.toggle("a11y-mode", isEnabled);
    if (a11yButton) {
      var textNode = a11yButton.querySelector(".view-toggle-text");
      a11yButton.classList.toggle("is-active", isEnabled);
      a11yButton.setAttribute("aria-pressed", String(isEnabled));
      a11yButton.setAttribute("aria-label", isEnabled ? "Выключить версию для слабовидящих" : "Включить версию для слабовидящих");
      a11yButton.setAttribute("title", isEnabled ? "Обычная версия" : "Версия для слабовидящих");
      if (textNode) {
        textNode.textContent = isEnabled ? "Обычная версия" : "Версия для слабовидящих";
      }
    }
    localStorage.setItem(A11Y_KEY, isEnabled ? "on" : "off");
  }

  var savedTheme = localStorage.getItem(THEME_KEY) === "dark";
  var savedA11y = localStorage.getItem(A11Y_KEY) === "on";

  applyTheme(savedTheme);
  applyA11y(savedA11y);
  setupRevealAnimations();

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      applyTheme(!body.classList.contains("dark-theme"));
    });
  }

  if (a11yButton) {
    a11yButton.addEventListener("click", function () {
      applyA11y(!body.classList.contains("a11y-mode"));
    });
  }

  if (printButton) {
    printButton.addEventListener("click", function () {
      window.print();
    });
  }

  if (backToTopButton) {
    function syncBackToTop() {
      backToTopButton.classList.toggle("is-visible", window.scrollY > 320);
    }

    syncBackToTop();
    window.addEventListener("scroll", syncBackToTop, { passive: true });
    backToTopButton.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (siteHeader) {
    function syncHeaderState() {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    syncHeaderState();
    window.addEventListener("scroll", syncHeaderState, { passive: true });
  }

  if (sectionNav) {
    var navLinks = Array.prototype.slice.call(sectionNav.querySelectorAll("a[href^='#']"));
    var sections = navLinks
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);

    function setCurrentSection(id) {
      navLinks.forEach(function (link) {
        var isCurrent = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-current", isCurrent);
        link.setAttribute("aria-current", isCurrent ? "true" : "false");
      });
    }

    if (sections.length > 0) {
      setCurrentSection(sections[0].id);

      var observer = new IntersectionObserver(
        function (entries) {
          var visibleEntries = entries.filter(function (entry) {
            return entry.isIntersecting;
          });

          if (visibleEntries.length === 0) {
            return;
          }

          visibleEntries.sort(function (a, b) {
            return a.boundingClientRect.top - b.boundingClientRect.top;
          });

          setCurrentSection(visibleEntries[0].target.id);
        },
        {
          rootMargin: "-20% 0px -60% 0px",
          threshold: [0.1, 0.4, 0.7]
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });

      if (window.location.hash) {
        var target = document.querySelector(window.location.hash);
        if (target && target.id) {
          setCurrentSection(target.id);
        }
      }
    }
  }
})();
