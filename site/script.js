// Get DOM elements
const themeToggleBtn = document.getElementById("theme-toggle");

// Function to set the theme
function setTheme(theme) {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "dark");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    localStorage.setItem("theme", "light");
  }
}

// Initialize theme based on user preference or system setting
function initializeTheme() {
  // Check if theme preference is stored in localStorage
  const storedTheme = localStorage.getItem("theme");
  if (storedTheme) {
    setTheme(storedTheme);
  } else {
    // Use system preference
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      setTheme("dark");
    } else {
      setTheme("light");
    }
  }
}

// Toggle theme when button is clicked
themeToggleBtn.addEventListener("click", function () {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  if (currentTheme === "dark") {
    setTheme("light");
  } else {
    setTheme("dark");
  }
});

// Listen for system theme changes
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", (e) => {
    // Only update if user hasn't manually set a preference
    if (!localStorage.getItem("theme")) {
      setTheme(e.matches ? "dark" : "light");
    }
  });

// Initialize theme when DOM is loaded
document.addEventListener("DOMContentLoaded", initializeTheme);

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
if (viewer) {
  const viewport = viewer.querySelector(".viewer-image");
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

  for (const button of document.querySelectorAll(".screenshot")) {
    button.addEventListener("click", () => {
      viewport.replaceChildren(button.querySelector("img").cloneNode());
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
  viewer.addEventListener("close", () => viewport.replaceChildren());
}
