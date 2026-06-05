const revealItems = document.querySelectorAll("[data-reveal]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
}

const form = document.querySelector("#inquiry-form");
const status = document.querySelector("#form-status");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = form.querySelector("button[type='submit']");
  const formData = new FormData(form);
  const contactEmail = form.dataset.contactEmail || "contact@estanciateckalodge.com";

  status.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Sending Request";

  try {
    const response = await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(formData).toString()
    });

    if (!response.ok) {
      throw new Error("Form submission failed");
    }

    form.reset();
    status.textContent = "Your inquiry has been sent. The lodge can now review the details of your Patagonia week.";
    submitButton.textContent = "Request Sent";
  } catch (error) {
    status.innerHTML = `Something interrupted the form. Please email <a href="mailto:${contactEmail}?subject=Estancia%20Tecka%20Lodge%20Inquiry">${contactEmail}</a>.`;
    submitButton.textContent = "Request Availability";
    submitButton.disabled = false;
  }
});
