(function () {
  var THEME_KEY = "site-theme";
  var A11Y_KEY = "site-a11y";
  var DEFENSE_KEY = "site-defense";
  var body = document.body;

  if (!body) {
    return;
  }

  var themeButton = document.querySelector("[data-toggle-theme]");
  var a11yButton = document.querySelector("[data-toggle-a11y]");
  var defenseButton = document.querySelector("[data-toggle-defense]");
  var printButton = document.querySelector("[data-print-page]");
  var backToTopButton = document.querySelector("[data-back-to-top]");
  var sectionNav = document.querySelector("[data-section-nav]");
  var siteHeader = document.querySelector(".site-header");
  var resourceFilter = document.querySelector("[data-resource-filter]");
  var resourceGrid = document.querySelector("[data-resource-grid]");
  var readingProgressBar = document.querySelector("[data-reading-progress-bar]");

  function getAbsoluteSectionLink(id) {
    return window.location.href.split("#")[0] + "#" + id;
  }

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
      element.style.setProperty("--reveal-delay", (index % 4) * 0.06 + "s");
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

  function applyDefenseMode(isEnabled) {
    body.classList.toggle("defense-mode", isEnabled);
    if (defenseButton) {
      var textNode = defenseButton.querySelector(".view-toggle-text");
      defenseButton.classList.toggle("is-active", isEnabled);
      defenseButton.setAttribute("aria-pressed", String(isEnabled));
      defenseButton.setAttribute("aria-label", isEnabled ? "Выключить режим показа для защиты" : "Включить режим показа для защиты");
      defenseButton.setAttribute("title", isEnabled ? "Обычный режим" : "Показ для защиты");
      if (textNode) {
        textNode.textContent = isEnabled ? "Обычный" : "Защита";
      }
    }
    localStorage.setItem(DEFENSE_KEY, isEnabled ? "on" : "off");
  }

  function setupCopyLinkButtons() {
    var copyButtons = Array.prototype.slice.call(document.querySelectorAll("[data-copy-link]"));

    copyButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var section = button.closest("[id]");
        if (!section || !section.id) {
          return;
        }

        var link = getAbsoluteSectionLink(section.id);

        function markCopied() {
          var originalText = button.textContent;
          button.textContent = "Ссылка скопирована";
          button.classList.add("is-copied");
          window.setTimeout(function () {
            button.textContent = originalText;
            button.classList.remove("is-copied");
          }, 1800);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(markCopied);
          return;
        }

        var helper = document.createElement("input");
        helper.value = link;
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
        markCopied();
      });
    });
  }

  function setupResourceFilter() {
    if (!resourceFilter || !resourceGrid) {
      return;
    }

    var filterButtons = Array.prototype.slice.call(resourceFilter.querySelectorAll("[data-filter]"));
    var cards = Array.prototype.slice.call(resourceGrid.querySelectorAll("[data-category]"));

    function applyFilter(category) {
      filterButtons.forEach(function (button) {
        var active = button.getAttribute("data-filter") === category;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      cards.forEach(function (card) {
        var show = category === "all" || card.getAttribute("data-category") === category;
        card.classList.toggle("is-hidden", !show);
      });
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.getAttribute("data-filter"));
      });
    });

    applyFilter("all");
  }

  function highlightLinkedSection(hash) {
    if (!hash) {
      return;
    }

    var target = document.querySelector(hash);
    if (!target) {
      return;
    }

    target.classList.remove("is-linked");
    window.requestAnimationFrame(function () {
      target.classList.add("is-linked");
      window.setTimeout(function () {
        target.classList.remove("is-linked");
      }, 1600);
    });
  }

  function setupHeaderState() {
    if (!siteHeader) {
      return;
    }

    function syncHeaderState() {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    syncHeaderState();
    window.addEventListener("scroll", syncHeaderState, { passive: true });
  }

  function setupBackToTop() {
    if (!backToTopButton) {
      return;
    }

    function syncBackToTop() {
      backToTopButton.classList.toggle("is-visible", window.scrollY > 320);
    }

    syncBackToTop();
    window.addEventListener("scroll", syncBackToTop, { passive: true });
    backToTopButton.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function setupSectionNavigation() {
    if (!sectionNav) {
      return;
    }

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

      sections.forEach(function (section) {
        section.classList.toggle("is-active-block", section.id === id);
      });
    }

    if (sections.length === 0) {
      return;
    }

    function syncReadingProgress() {
      if (!readingProgressBar) {
        return;
      }

      var firstSection = sections[0];
      var lastSection = sections[sections.length - 1];
      var start = firstSection.offsetTop;
      var end = lastSection.offsetTop + lastSection.offsetHeight - window.innerHeight * 0.55;
      var progress = (window.scrollY - start) / Math.max(end - start, 1);
      var clamped = Math.max(0, Math.min(1, progress));
      readingProgressBar.style.width = clamped * 100 + "%";
    }

    setCurrentSection(sections[0].id);
    syncReadingProgress();

    if ("IntersectionObserver" in window) {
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
          rootMargin: "-18% 0px -58% 0px",
          threshold: [0.15, 0.35, 0.7]
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }

    window.addEventListener("scroll", syncReadingProgress, { passive: true });
    window.addEventListener("resize", syncReadingProgress);

    if (window.location.hash) {
      var target = document.querySelector(window.location.hash);
      if (target && target.id) {
        setCurrentSection(target.id);
      }
    }
  }

  var savedTheme = localStorage.getItem(THEME_KEY) === "dark";
  var savedA11y = localStorage.getItem(A11Y_KEY) === "on";
  var savedDefense = localStorage.getItem(DEFENSE_KEY) === "on";

  applyTheme(savedTheme);
  applyA11y(savedA11y);
  applyDefenseMode(savedDefense);
  setupRevealAnimations();
  setupCopyLinkButtons();
  setupResourceFilter();
  setupHeaderState();
  setupBackToTop();
  setupSectionNavigation();
  highlightLinkedSection(window.location.hash);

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

  if (defenseButton) {
    defenseButton.addEventListener("click", function () {
      applyDefenseMode(!body.classList.contains("defense-mode"));
    });
  }

  if (printButton) {
    printButton.addEventListener("click", function () {
      window.print();
    });
  }

  window.addEventListener("hashchange", function () {
    highlightLinkedSection(window.location.hash);
  });
})();
