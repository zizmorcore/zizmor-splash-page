// Get DOM elements
const themeToggleBtn = document.getElementById("theme-toggle");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let preferredTheme;

// Function to set the theme
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
}

// Initialize theme based on user preference or system setting
function initializeTheme() {
  // Check if theme preference is stored in localStorage
  try {
    preferredTheme = localStorage.getItem("theme");
  } catch {
    // Use system preference when storage is blocked.
  }
  setTheme(preferredTheme || (systemTheme.matches ? "dark" : "light"));
  themeToggleBtn.hidden = false;
}

// Toggle theme when button is clicked
themeToggleBtn.addEventListener("click", function () {
  preferredTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(preferredTheme);
  try {
    localStorage.setItem("theme", preferredTheme);
  } catch {
    // The choice still applies to this page.
  }
});

// Listen for system theme changes
systemTheme.addEventListener("change", (event) => {
  // Only update if user hasn't manually set a preference
  if (!preferredTheme) setTheme(event.matches ? "dark" : "light");
});

initializeTheme();

// Keep the title as a fallback until the term can be tapped or focused.
for (const term of document.querySelectorAll("dfn[title]")) {
  const button = document.createElement("button");
  const definition = document.createElement("span");
  definition.id = `definition-${term.textContent}`;
  definition.setAttribute("role", "tooltip");
  definition.textContent = term.title;
  definition.hidden = true;
  button.type = "button";
  button.textContent = term.textContent;
  button.setAttribute("aria-describedby", definition.id);
  term.removeAttribute("title");
  term.replaceChildren(button, definition);

  function show() {
    definition.hidden = false;
  }

  function hide() {
    definition.hidden = true;
  }

  term.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") show();
  });
  term.addEventListener("pointerleave", () => {
    if (!button.matches(":focus")) hide();
  });
  button.addEventListener("focus", show);
  button.addEventListener("blur", hide);
  button.addEventListener("click", () => {
    button.focus();
    show();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  });
}

const viewer = document.getElementById("image-viewer");
const demoLink = document.querySelector(".hero-image .screenshot");
const demoToggle = document.querySelector(".demo-toggle");

if (demoLink) {
  // The still is the last frame of the GIF, with the results visible.
  const animation = demoLink.querySelector("source");
  const autoplay = window.matchMedia(animation.media);

  function setPlaying(playing) {
    // Changing a matching <source> can trigger a second download.
    if (window.matchMedia(animation.media).matches !== playing) {
      animation.media = playing ? "all" : "not all";
      if (viewer.contains(demoToggle)) {
        viewer.querySelector("source").media = animation.media;
      }
    }
    demoToggle.classList.toggle("playing", playing);
    demoToggle.setAttribute("aria-label", playing ? "Stop demo" : "Play demo");
  }

  setPlaying(autoplay.matches);
  demoToggle.hidden = false;
  demoToggle.addEventListener("click", () => {
    setPlaying(!demoToggle.classList.contains("playing"));
  });
  autoplay.addEventListener("change", (event) => setPlaying(event.matches));
}

if (viewer && typeof viewer.showModal === "function") {
  const viewport = viewer.querySelector(".viewer-image");
  const controls = viewer.querySelector(".viewer-controls");
  const zoom = viewer.querySelector(".zoom");

  // Both views are identical when the entire image fits at its natural size.
  new ResizeObserver(() => {
    const image = viewport.querySelector("img");
    if (image) {
      zoom.hidden =
        image.naturalWidth <= viewport.clientWidth &&
        image.naturalHeight <= viewport.clientHeight;
    }
  }).observe(viewport);

  function fitImage(fit) {
    viewer.classList.toggle("fit", fit);
    zoom.setAttribute("aria-label", fit ? "Zoom in" : "Fit image");
    viewport.scrollTo(0, 0);
  }

  for (const link of document.querySelectorAll(".screenshot")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      // Let the browser handle opening the original image in a new tab.
      if (event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      viewport.replaceChildren(link.querySelector("picture, img").cloneNode(true));
      if (link === demoLink) controls.prepend(demoToggle);
      viewer.showModal();
      // Start at full resolution on phones so the terminal text is legible.
      fitImage(window.matchMedia("(min-width: 50rem)").matches);
    });
  }

  zoom.addEventListener("click", () => {
    fitImage(!viewer.classList.contains("fit"));
  });
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => {
    if (controls.contains(demoToggle)) demoLink.after(demoToggle);
    viewport.replaceChildren();
  });
}
