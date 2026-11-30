const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const contactForm = document.querySelector("[data-contact-form]");

const closeMenu = () => {
  nav?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Abrir menú");
};

navToggle?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("is-open") ?? false;
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
});

nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav?.classList.contains("is-open")) {
    closeMenu();
    navToggle?.focus();
  }
});
document.addEventListener("click", (event) => {
  if (event.target instanceof Element && !event.target.closest(".site-header")) closeMenu();
});
window.matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);
document.addEventListener("focusin", (event) => {
  if (event.target instanceof Element && !event.target.closest(".site-header")) closeMenu();
});

document.querySelectorAll("[data-year]").forEach((target) => {
  target.textContent = new Date().getFullYear();
});

if (contactForm) {
  const params = new URLSearchParams(window.location.search);
  for (const field of ["plan", "area"]) {
    const select = contactForm.elements.namedItem(field);
    const value = params.get(field);
    if (select instanceof HTMLSelectElement && [...select.options].some((option) => option.value === value)) {
      select.value = value;
    }
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    for (const name of ["nombre", "mensaje"]) {
      const input = contactForm.elements.namedItem(name);
      input.setCustomValidity(input.value.trim() ? "" : "Completa este campo sin dejarlo en blanco.");
    }
    if (!contactForm.reportValidity()) return;
    const data = new FormData(contactForm);
    const plan = contactForm.elements.namedItem("plan").selectedOptions[0].textContent;
    const area = contactForm.elements.namedItem("area").selectedOptions[0].textContent;
    const body = [
      "Nombre: " + data.get("nombre").trim(),
      "Email: " + data.get("email").trim(),
      "Plan: " + plan,
      "Servicio: " + area,
      "",
      "Objetivo: " + data.get("mensaje").trim(),
    ].join("\n");
    const subject = "Solicitud de asesoría LGR Fitness - " + plan;
    const note = contactForm.querySelector("[data-form-note]");
    if (note) note.textContent = "Envía la solicitud desde tu app de correo. Tus datos siguen aquí si necesitas editarlos.";
    const mailto = "mailto:info@lgrfitness.site?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    const fallback = contactForm.querySelector("[data-contact-fallback]");
    if (fallback) {
      fallback.href = mailto;
      fallback.hidden = false;
    }
    window.location.href = mailto;
  });
  contactForm.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      event.target.setCustomValidity("");
    }
    const fallback = contactForm.querySelector("[data-contact-fallback]");
    if (fallback) fallback.hidden = true;
    const note = contactForm.querySelector("[data-form-note]");
    if (note) note.textContent = "";
  });
}

const renderIcons = () => window.lucide?.createIcons();
document.querySelector("[data-icons]")?.addEventListener("load", renderIcons);
renderIcons();
