/* Small, dependency-free enhancements. Links and content work without JavaScript. */
(() => {
  "use strict";

  const root = document.documentElement;
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("navigation");
  const header = document.querySelector(".site-header");
  const mobile = window.matchMedia("(max-width: 900px)");

  if (menuButton && navigation && header) {
    const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";
    function setMenu(open, restoreFocus = false) {
      navigation.classList.toggle("is-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      if (restoreFocus) menuButton.focus();
    }

    menuButton.addEventListener("click", () => setMenu(!isOpen()));
    navigation.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link || !isOpen()) return;
      setMenu(false);
      // Move focus out of the now-hidden mobile menu on same-page navigation.
      const hash = link.getAttribute("href");
      const target = hash.startsWith("#") && document.getElementById(hash.slice(1));
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && isOpen()) setMenu(false, true);
    });
    document.addEventListener("click", event => {
      if (isOpen() && !header.contains(event.target)) setMenu(false);
    });
    header.addEventListener("focusout", event => {
      if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
    });
    const resetMenu = () => setMenu(false);
    if (mobile.addEventListener) mobile.addEventListener("change", resetMenu);
    else if (mobile.addListener) mobile.addListener(resetMenu);
    window.addEventListener("pageshow", resetMenu);
  }

  const cards = Array.from(document.querySelectorAll(".work-card"));
  const filters = Array.from(document.querySelectorAll("[data-filter]"));
  const count = document.querySelector(".project-count");

  function filterProjects(category) {
    let visible = 0;
    cards.forEach(card => {
      const categories = (card.dataset.category || "").split(/\s+/);
      const show = category === "all" || categories.includes(category);
      card.hidden = !show;
      if (show) visible++;
    });
    filters.forEach(button => {
      const selected = button.dataset.filter === category;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (count) count.textContent = visible + (visible === 1 ? " selected project" : " selected projects");
  }

  filters.forEach(button => {
    button.addEventListener("click", () => filterProjects(button.dataset.filter));
  });
  if (filters.length && cards.length) filterProjects("all");

  // Track the section in reading order. Never hide content while waiting for animations.
  const sectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = sectionLinks
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(item => item.section);
  let scheduled = false;
  function updateActiveSection() {
    scheduled = false;
    const threshold = (header ? header.getBoundingClientRect().height : 0) + Math.min(180, window.innerHeight * 0.22);
    let active = null;
    sections.forEach(item => {
      if (item.section.getBoundingClientRect().top <= threshold) active = item.link;
    });
    if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight - 3) {
      active = sections[sections.length - 1]?.link || null;
    }
    sections.forEach(({ link }) => {
      const selected = active === link;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function scheduleActiveSection() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateActiveSection);
    }
  }
  if (sections.length) {
    window.addEventListener("scroll", scheduleActiveSection, { passive: true });
    window.addEventListener("resize", scheduleActiveSection);
    window.addEventListener("hashchange", scheduleActiveSection);
    window.addEventListener("load", scheduleActiveSection);
    updateActiveSection();
  }

  // Native dialog viewer: ordinary image links are the fallback.
  const photoLinks = Array.from(document.querySelectorAll("figure a[href]"))
    .filter(link => link.querySelector("img") && /\.(?:png|jpe?g|webp|gif|avif)$/i.test(link.getAttribute("href")));
  if (photoLinks.length && typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function") {
    const dialog = document.createElement("dialog");
    dialog.className = "image-dialog";
    dialog.setAttribute("aria-label", "Project image viewer");
    dialog.innerHTML = '<div class="viewer-panel">' +
      '<div class="viewer-toolbar"><span class="viewer-position" aria-live="polite"></span>' +
      '<a class="viewer-original" target="_blank" rel="noopener noreferrer">Open full image ↗</a>' +
      '<button type="button" class="viewer-close" aria-label="Close image viewer">×</button></div>' +
      '<div class="viewer-stage"><button type="button" class="viewer-prev" aria-label="Previous image">‹</button>' +
      '<img class="viewer-image" alt="" decoding="async">' +
      '<button type="button" class="viewer-next" aria-label="Next image">›</button></div>' +
      '<p class="viewer-caption"></p></div>';
    document.body.append(dialog);
    const image = dialog.querySelector(".viewer-image");
    const position = dialog.querySelector(".viewer-position");
    const caption = dialog.querySelector(".viewer-caption");
    const original = dialog.querySelector(".viewer-original");
    const prev = dialog.querySelector(".viewer-prev");
    const next = dialog.querySelector(".viewer-next");
    const close = dialog.querySelector(".viewer-close");
    let group = [], index = 0, trigger = null;

    function render() {
      const link = group[index];
      const thumb = link.querySelector("img");
      const figcaption = link.closest("figure").querySelector("figcaption");
      image.alt = thumb.alt;
      image.src = link.href;
      original.href = link.href;
      position.textContent = (index + 1) + " / " + group.length;
      caption.textContent = figcaption ? figcaption.textContent.trim() : thumb.alt;
      prev.hidden = next.hidden = group.length < 2;
    }
    function move(delta) {
      if (group.length > 1) {
        index = (index + delta + group.length) % group.length;
        render();
      }
    }
    photoLinks.forEach(link => {
      const thumb = link.querySelector("img");
      link.setAttribute("aria-label", "Enlarge image: " + thumb.alt);
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const collection = link.closest(".eod-gallery, .gearbox-chart-grid, .gearbox-media-pair, .gearbox-photo-grid");
        group = collection ? photoLinks.filter(item => collection.contains(item)) : [link];
        index = group.indexOf(link);
        trigger = link;
        render();
        try {
          dialog.showModal();
          event.preventDefault();
          root.classList.add("viewer-open");
          close.focus();
        } catch (_) {
          // If a browser cannot open the dialog, the original image link remains usable.
        }
      });
    });
    close.addEventListener("click", () => dialog.close());
    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    dialog.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      root.classList.remove("viewer-open");
      if (trigger) trigger.focus({ preventScroll: true });
      image.removeAttribute("src");
    });
    image.addEventListener("error", () => {
      const fallback = group[index]?.querySelector("img");
      if (fallback && image.src !== fallback.src) image.src = fallback.src;
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  root.classList.add("js");
})();
