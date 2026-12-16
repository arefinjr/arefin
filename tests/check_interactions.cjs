/* Dependency-free unit smoke test of script.js using small DOM fixtures.
   This validates logic, not browser rendering or the browser's native dialog behavior. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

class Element {
  constructor(attrs = {}) {
    this.attrs = { ...attrs };
    this.dataset = {};
    this.hidden = false;
    this.children = [];
    this.listeners = new Map();
    this.classes = new Set();
    this.classList = {
      add: (...names) => names.forEach(n => this.classes.add(n)),
      remove: (...names) => names.forEach(n => this.classes.delete(n)),
      contains: n => this.classes.has(n),
      toggle: (n, force = !this.classes.has(n)) => { force ? this.classes.add(n) : this.classes.delete(n); return force; }
    };
    this.nodes = {};
    this.matchesBySelector = {};
    this.textContent = "";
    this.rect = { top: 0, height: 0 };
  }
  addEventListener(name, fn) { const list = this.listeners.get(name) || []; list.push(fn); this.listeners.set(name, list); }
  dispatch(name, event = {}) {
    event.target ||= this;
    event.preventDefault ||= () => { event.defaultPrevented = true; };
    for (const fn of this.listeners.get(name) || []) fn(event);
    return event;
  }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  removeAttribute(k) { delete this.attrs[k]; if (k === "src") this.src = ""; }
  querySelector(k) { return this.nodes[k] ?? null; }
  querySelectorAll(k) { return this.nodes[k] ?? []; }
  closest(k) { return this.matchesBySelector[k] ?? (k === "a" && this.href ? this : null); }
  contains(other) { return this === other || this.children.includes(other); }
  focus() { this.focused = true; }
  getBoundingClientRect() { return this.rect; }
  get hash() { return this.attrs.href?.split("#")[1] === undefined ? "" : "#" + this.attrs.href.split("#")[1]; }
}
class Dialog extends Element {
  constructor() {
    super();
    for (const selector of [".viewer-image", ".viewer-position", ".viewer-caption", ".viewer-original", ".viewer-prev", ".viewer-next", ".viewer-close"])
      this.nodes[selector] = new Element();
  }
  showModal() { this.open = true; }
  close() { this.open = false; this.dispatch("close"); }
}

const root = new Element(); root.scrollHeight = 5000;
const menu = new Element({ "aria-expanded": "false" });
const nav = new Element(), header = new Element();
header.children = [menu, nav]; header.rect.height = 76;
const home = new Element(); home.rect.top = 900;
const contact = new Element(); contact.rect.top = 3500;
const homeLink = new Element({ href: "#projects" }); homeLink.href = "#projects";
const contactLink = new Element({ href: "#contact" }); contactLink.href = "#contact";
nav.children = [homeLink, contactLink]; header.children.push(homeLink, contactLink);
const filters = ["all", "robotics", "manufacturing"].map(category => {
  const e = new Element(); e.dataset.filter = category; return e;
});
const cards = ["robotics", "robotics", "robotics", "manufacturing", "robotics"].map(category => {
  const e = new Element(); e.dataset.category = category; return e;
});
const count = new Element(), year = new Element();
const collectionSelector = ".eod-gallery, .gearbox-chart-grid, .gearbox-media-pair, .gearbox-photo-grid";
const collection = new Element();
const photoLinks = [1,2].map(n => {
  const link = new Element({ href: "photo-" + n + ".jpg" });
  link.href = "http://test/photo-" + n + ".jpg";
  const thumb = new Element(); thumb.alt = "Photo " + n; thumb.src = "preview-" + n + ".webp";
  const figure = new Element(), caption = new Element(); caption.textContent = "Caption " + n;
  figure.nodes.figcaption = caption;
  link.nodes.img = thumb;
  link.matchesBySelector.figure = figure;
  link.matchesBySelector[collectionSelector] = collection;
  collection.children.push(link);
  return link;
});
const document = new Element();
document.documentElement = root; document.body = { append: e => { document.dialog = e; } };
document.nodes = {
  ".menu-toggle": menu, ".site-header": header, ".work-card": cards, "[data-filter]": filters,
  ".project-count": count, ".nav-links a[href^=\"#\"]": [homeLink, contactLink], "figure a[href]": photoLinks
};
document.getElementById = id => ({ navigation:nav, year, projects:home, contact })[id] || null;
document.createElement = tag => tag === "dialog" ? new Dialog() : new Element();
const window = new Element();
const media = new Element(); window.matchMedia = () => media;
window.innerHeight = 900; window.scrollY = 0;
const script = fs.readFileSync(path.join(__dirname, "../js/script.js"), "utf8");
vm.runInNewContext(script, { window, document, HTMLDialogElement: Dialog, requestAnimationFrame: fn => fn(), Date });

assert.equal(root.classList.contains("js"), true);
assert.equal(count.textContent, "5 selected projects");
filters[1].dispatch("click");
assert.equal(cards.filter(card => !card.hidden).length, 4);
assert.equal(filters[1].getAttribute("aria-pressed"), "true");
assert.equal(count.textContent, "4 selected projects");
filters[2].dispatch("click");
assert.equal(cards.filter(card => !card.hidden).length, 1);
assert.equal(count.textContent, "1 selected project");
filters[0].dispatch("click");
assert.equal(cards.every(card => !card.hidden), true);

menu.dispatch("click");
assert.equal(menu.getAttribute("aria-expanded"), "true");
assert.equal(nav.classList.contains("is-open"), true);
document.dispatch("keydown", { key:"Escape" });
assert.equal(menu.getAttribute("aria-expanded"), "false");
assert.equal(menu.focused, true);
menu.dispatch("click");
nav.dispatch("click", { target:homeLink });
assert.equal(menu.getAttribute("aria-expanded"), "false");
assert.equal(home.focused, true);
menu.dispatch("click");
media.dispatch("change");
assert.equal(menu.getAttribute("aria-expanded"), "false");
menu.dispatch("click");
document.dispatch("click", { target: new Element() });
assert.equal(menu.getAttribute("aria-expanded"), "false");

home.rect.top = 100;
window.scrollY = 800;
window.dispatch("scroll");
assert.equal(homeLink.getAttribute("aria-current"), "location");
contact.rect.top = 100;
window.scrollY = 3400;
window.dispatch("scroll");
assert.equal(contactLink.getAttribute("aria-current"), "location");
assert.equal(homeLink.getAttribute("aria-current"), null);

const event = photoLinks[0].dispatch("click", { button:0 });
assert.equal(event.defaultPrevented, true);
const dialog = document.dialog;
assert.equal(dialog.open, true);
assert.equal(dialog.nodes[".viewer-position"].textContent,"1 / 2");
assert.equal(dialog.nodes[".viewer-image"].src,photoLinks[0].href);
dialog.nodes[".viewer-next"].dispatch("click");
assert.equal(dialog.nodes[".viewer-position"].textContent,"2 / 2");
assert.equal(dialog.nodes[".viewer-caption"].textContent,"Caption 2");
dialog.dispatch("keydown", { key:"ArrowRight" });
assert.equal(dialog.nodes[".viewer-position"].textContent,"1 / 2");
dialog.nodes[".viewer-close"].dispatch("click");
assert.equal(dialog.open,false);
assert.equal(root.classList.contains("viewer-open"),false);
assert.equal(photoLinks[0].focused,true);
assert.equal(photoLinks[0].dispatch("click",{button:0,ctrlKey:true}).defaultPrevented,undefined);
assert.equal(Number(year.textContent),new Date().getFullYear());

// Verify initialization does not throw on pages with no menu, cards, photos or year.
const empty = new Element();
empty.documentElement = new Element();
empty.getElementById = () => null;
vm.runInNewContext(script,{window,document:empty,requestAnimationFrame: fn => fn(),Date});
assert.equal(empty.documentElement.classList.contains("js"),true);
console.log("PASS: filters/count, mobile menu, focus, section tracking, image viewer navigation, fallback initialization, year.");
