"use strict";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
const mobileLayout = window.matchMedia("(max-width: 50rem)");

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.hidden = false;
document.documentElement.classList.add("is-enhanced");

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});
navigation.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("click", event => {
  if (navigation.classList.contains("is-open") && !event.target.closest(".site-header")) {
    setMenu(false);
  }
});
mobileLayout.addEventListener("change", () => setMenu(false));

if (document.body.dataset.page === "home") {
  const navLinks = [...navigation.querySelectorAll("[data-section]")];
  const sections = navLinks.map(link => document.getElementById(link.dataset.section));
  const header = document.querySelector(".site-header");
  const announcer = document.getElementById("announcer");
  let frameRequested = false;

  function updateNavigation() {
    frameRequested = false;
    const marker = header.getBoundingClientRect().bottom + Math.min(innerHeight * .24, 172);
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) active = section;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) {
      active = sections[sections.length - 1];
    }
    for (const link of navLinks) {
      if (link.dataset.section === active.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function requestNavUpdate() {
    if (!frameRequested) {
      frameRequested = true;
      requestAnimationFrame(updateNavigation);
    }
  }
  addEventListener("scroll", requestNavUpdate, { passive: true });
  addEventListener("resize", requestNavUpdate);
  addEventListener("pageshow", requestNavUpdate);
  updateNavigation();

  const form = document.getElementById("terminal-form");
  const input = document.getElementById("command-input");
  const code = document.getElementById("profile-code");
  const output = document.getElementById("shell-output");
  const title = document.getElementById("editor-title");
  const copyCode = document.querySelector("[data-copy-code]");
  const copyEmail = document.querySelector("[data-copy-email]");
  const emailLink = document.querySelector(".email-link");
  const codeTitle = title.textContent;
  const commandHistory = [];
  let historyIndex = 0;

  form.hidden = false;
  copyCode.hidden = false;
  copyEmail.hidden = false;

  function showProfile() {
    output.replaceChildren();
    output.hidden = true;
    code.hidden = false;
    copyCode.hidden = false;
    title.textContent = codeTitle;
    announcer.textContent = "Python profile displayed.";
  }

  function showResponse(entry, message, withLinks = false) {
    code.hidden = true;
    copyCode.hidden = true;
    title.textContent = "~/portfolio/shell";
    output.hidden = false;
    const echo = document.createElement("p");
    echo.className = "echo";
    echo.textContent = "$ " + entry;
    const result = document.createElement("p");
    result.textContent = message;
    output.replaceChildren(echo, result);

    if (withLinks) {
      const links = document.createElement("div");
      links.className = "command-links";
      for (const section of sections) {
        const link = document.createElement("a");
        link.href = "#" + section.id;
        link.textContent = section.id;
        links.append(link);
      }
      output.append(links);
      const tip = document.createElement("p");
      tip.textContent = "whoami · show profile info";
      output.append(tip);
    }

    const restore = document.createElement("button");
    restore.type = "button";
    restore.className = "shell-restore";
    restore.textContent = "Show code";
    restore.addEventListener("click", () => {
      showProfile();
      input.focus();
    });
    output.append(restore);
    announcer.textContent = [message, withLinks ? "about, skills, projects, blog, contact." : ""].join(" ");
    output.parentElement.scrollTop = 0;
  }

  function navigateTo(section) {
    showProfile();
    const target = section.querySelector("h1, h2");
    target.tabIndex = -1;
    if (location.hash !== "#" + section.id) history.pushState(null, "", "#" + section.id);
    section.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
    announcer.textContent = "";
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const entry = input.value.trim() || "help";
    if (commandHistory[commandHistory.length - 1] !== entry) commandHistory.push(entry);
    if (commandHistory.length > 20) commandHistory.shift();
    historyIndex = commandHistory.length;
    input.value = "";
    const command = entry.toLowerCase().replace(/^\$\s*/, "").trim();
    const destination = command.replace(/^cd\s+/, "").replace(/^(?:~\/|\.\/|\/|#)/, "").replace(/\/$/, "");
    const section = sections.find(item => item.id === destination);
    if (section) {
      navigateTo(section);
      return;
    }
    if (command === "clear" || command === "cat about.py") showProfile();
    else if (command === "help" || command === "ls") {
      showResponse(entry, "Type or select a section to visit it.", true);
    } else if (command === "whoami") {
      showResponse(entry, "Jacob Sutherland. Software developer and systems tinkerer in Chicagoland.");
    } else {
      showResponse(entry, "Unknown command. Type help to list the sections.");
    }
    input.focus({ preventScroll: true });
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      input.value = "";
      showProfile();
    } else if (commandHistory.length && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const step = event.key === "ArrowUp" ? -1 : 1;
      historyIndex = Math.max(0, Math.min(commandHistory.length, historyIndex + step));
      input.value = commandHistory[historyIndex] || "";
    }
  });

  const feedbackTimers = new WeakMap();
  function showCopyFeedback(button, copied) {
    clearTimeout(feedbackTimers.get(button));
    const symbol = button.querySelector("use");
    const label = button.querySelector("span");
    symbol.setAttribute("href", "#ui-" + (copied ? "check" : "copy"));
    if (label) label.textContent = copied ? "Address copied" : "Text selected";
    const previousTitle = button === copyCode ? "Copy Python snippet" : "Copy email address";
    const feedback = copied ? "Copied to clipboard" : "Text selected. Use your device’s copy command.";
    button.title = feedback;
    announcer.textContent = feedback;
    const timer = setTimeout(() => {
      symbol.setAttribute("href", "#ui-copy");
      if (label) label.textContent = "Copy address";
      button.title = previousTitle;
    }, 2200);
    feedbackTimers.set(button, timer);
  }

  async function copyText(button, value, element) {
    try {
      await navigator.clipboard.writeText(value);
      showCopyFeedback(button, true);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      showCopyFeedback(button, false);
    }
  }

  copyCode.addEventListener("click", () => {
    const value = [...code.querySelectorAll(".line-text")].map(line => line.textContent).join("\n");
    copyText(copyCode, value, code);
  });
  copyEmail.addEventListener("click", () => {
    copyText(copyEmail, emailLink.textContent.trim(), emailLink);
  });
}
