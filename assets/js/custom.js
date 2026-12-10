(function () {
  "use strict";

  const form = document.querySelector("#contact-feedback-form");
  if (!form) {
    return;
  }

  const fields = Array.from(form.querySelectorAll("[required]"));
  const submitButton = document.querySelector("#contact-submit");
  const clearButton = document.querySelector("#contact-clear");
  const phoneField = document.querySelector("#contact-phone");
  const result = document.querySelector("#contact-form-result");

  const errorIds = {
    firstName: "first-name-error",
    lastName: "last-name-error",
    email: "email-error",
    phone: "phone-error",
    address: "address-error",
    designRating: "design-rating-error",
    usabilityRating: "usability-rating-error",
    contentRating: "content-rating-error"
  };

  function getError(field) {
    const value = field.value.trim();
    field.setCustomValidity("");

    if (!value) {
      return "Šis laukas yra privalomas.";
    }

    if (field.name === "firstName" || field.name === "lastName") {
      return /^\p{L}+$/u.test(value) ? "" : "Naudokite tik raides.";
    }

    if (field.name === "email") {
      return field.validity.typeMismatch ? "Įveskite taisyklingą el. pašto adresą." : "";
    }

    if (field.name === "phone") {
      return /^\+370 6\d{2} \d{5}$/.test(value)
        ? ""
        : "Įveskite lietuvišką mobiliojo telefono numerį: +370 6xx xxxxx.";
    }

    if (field.name.endsWith("Rating")) {
      const rating = Number(value);
      return Number.isInteger(rating) && rating >= 1 && rating <= 10
        ? ""
        : "Įvertinimas turi būti sveikasis skaičius nuo 1 iki 10.";
    }

    return "";
  }

  function validateField(field, showError) {
    const message = getError(field);
    field.setCustomValidity(message);

    const errorElement = document.getElementById(errorIds[field.name]);
    if (showError && message) {
      field.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");
      errorElement.textContent = message;
      errorElement.classList.add("is-visible");
    } else {
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
      errorElement.textContent = "";
      errorElement.classList.remove("is-visible");
    }

    return message === "";
  }

  function updateSubmitState() {
    const allValid = fields.every((field) => validateField(field, field.dataset.touched === "true"));
    submitButton.disabled = !allValid;
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, "");
    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    } else if (digits.startsWith("8")) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, 8);
    if (!digits) {
      return "";
    }

    let formatted = `+370 ${digits.slice(0, 3)}`;
    if (digits.length > 3) {
      formatted += ` ${digits.slice(3)}`;
    }
    return formatted;
  }

  function appendResultRow(label, value) {
    const row = document.createElement("p");
    row.className = "result-row";
    const labelElement = document.createElement("strong");
    labelElement.textContent = `${label}: `;
    row.append(labelElement, document.createTextNode(value));
    result.appendChild(row);
  }

  fields.forEach((field) => {
    field.dataset.touched = "false";
    field.addEventListener("input", () => {
      field.dataset.touched = "true";
      if (field === phoneField) {
        field.value = formatPhone(field.value);
      }
      updateSubmitState();
    });
    field.addEventListener("change", () => {
      field.dataset.touched = "true";
      updateSubmitState();
    });
    field.addEventListener("blur", () => {
      field.dataset.touched = "true";
      validateField(field, true);
      updateSubmitState();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const allValid = fields.every((field) => {
      field.dataset.touched = "true";
      return validateField(field, true);
    });
    submitButton.disabled = !allValid;
    if (!allValid) {
      form.querySelector(".is-invalid").focus();
      return;
    }

    const formData = new FormData(form);
    const feedback = {
      firstName: formData.get("firstName").trim(),
      lastName: formData.get("lastName").trim(),
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim(),
      address: formData.get("address").trim(),
      designRating: Number(formData.get("designRating")),
      usabilityRating: Number(formData.get("usabilityRating")),
      contentRating: Number(formData.get("contentRating"))
    };

    console.log("Kontaktų formos duomenys:", feedback);
    result.replaceChildren();
    result.classList.add("is-visible");
    appendResultRow("Vardas", feedback.firstName);
    appendResultRow("Pavardė", feedback.lastName);
    appendResultRow("El. paštas", feedback.email);
    appendResultRow("Tel. numeris", feedback.phone);
    appendResultRow("Adresas", feedback.address);
    appendResultRow("Dizaino įvertinimas", feedback.designRating);
    appendResultRow("Naudojimo patogumo įvertinimas", feedback.usabilityRating);
    appendResultRow("Turinio įvertinimas", feedback.contentRating);

    const average = (
      feedback.designRating + feedback.usabilityRating + feedback.contentRating
    ) / 3;
    appendResultRow(
      `${feedback.firstName} ${feedback.lastName} įvertinimų vidurkis`,
      average.toLocaleString("lt-LT", { maximumFractionDigits: 2 })
    );
  });

  clearButton.addEventListener("click", () => {
    form.reset();
    result.replaceChildren();
    result.classList.remove("is-visible");

    fields.forEach((field) => {
      field.dataset.touched = "false";
      field.setCustomValidity("");
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
      const errorElement = document.getElementById(errorIds[field.name]);
      errorElement.textContent = "";
      errorElement.classList.remove("is-visible");
    });

    submitButton.disabled = true;
  });

  updateSubmitState();
})();
