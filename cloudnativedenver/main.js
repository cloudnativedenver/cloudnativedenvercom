// Signup form: checks the address before the browser posts the form to
// Netlify Forms. The form works without this script. To submit with fetch
// instead, send application/x-www-form-urlencoded and keep the form-name
// field: new URLSearchParams(new FormData(form)).toString()
(() => {
  const form = document.querySelector("[data-signup]");
  if (!form) return;

  const input = form.querySelector('input[type="email"]');
  const help = form.querySelector("[data-signup-help]");
  form.noValidate = true;

  form.addEventListener("submit", (event) => {
    const valid = input.checkValidity();
    input.toggleAttribute("aria-invalid", !valid);
    if (valid) return;

    event.preventDefault();
    help.textContent =
      "That address looks incomplete. Write it as name@example.com.";
    input.focus();
  });
})();
