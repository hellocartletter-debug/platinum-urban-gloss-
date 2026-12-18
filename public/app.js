document.getElementById("year").textContent = new Date().getFullYear();
document.querySelectorAll("[data-service]").forEach(link => link.addEventListener("click", () => {
  const select = document.querySelector('select[name="service"]');
  if (select) select.value = link.dataset.service;
}));
const form = document.getElementById("bookingForm");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = document.getElementById("formMessage");
  const data = Object.fromEntries(new FormData(form).entries());
  message.textContent = "Sending your request…";
  try {
    const response = await fetch("/api/appointments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Please try again.");
    message.textContent = `Request received. Reference: ${result.reference}. The team will contact you to confirm.`;
    form.reset();
  } catch (error) {
    message.textContent = error.message + " You can also use the WhatsApp link.";
  }
});
