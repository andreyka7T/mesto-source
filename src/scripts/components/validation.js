function showInputError(input, error, settings) {
  input.classList.add(settings.inputErrorClass);
  input.setAttribute("aria-invalid", "true");
  error.textContent =
    (input.validity.patternMismatch && input.dataset.errorMessage) ||
    input.validationMessage;
  error.classList.add(settings.errorClass);
}

function hideInputError(input, error, settings) {
  input.classList.remove(settings.inputErrorClass);
  input.removeAttribute("aria-invalid");
  error.textContent = "";
  error.classList.remove(settings.errorClass);
}

function checkInputValidity(input, error, settings) {
  if (input.validity.valid) {
    hideInputError(input, error, settings);
  } else {
    showInputError(input, error, settings);
  }
}

function hasInvalidInput(inputs) {
  return inputs.some((input) => !input.validity.valid);
}

export function disableSubmitButton(button, settings) {
  button.disabled = true;
  button.classList.add(settings.inactiveButtonClass);
}

export function enableSubmitButton(button, settings) {
  button.disabled = false;
  button.classList.remove(settings.inactiveButtonClass);
}

export function toggleButtonState(inputs, button, settings) {
  const isUnchanged = inputs.every(
    (input) => input.value === input.defaultValue,
  );
  const isLoading = button.form.getAttribute("aria-busy") === "true";
  if (isLoading || hasInvalidInput(inputs) || isUnchanged) {
    disableSubmitButton(button, settings);
  } else {
    enableSubmitButton(button, settings);
  }
}

function getFormElements(form, settings) {
  const inputs = Array.from(form.querySelectorAll(settings.inputSelector));
  const button = form.querySelector(settings.submitButtonSelector);
  const errors = inputs.map((input) =>
    form.querySelector(`#${input.id}-error`),
  );
  return { inputs, errors, button };
}

function setEventListeners(form, settings) {
  const { inputs, errors, button } = getFormElements(form, settings);
  inputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      checkInputValidity(input, errors[index], settings);
      toggleButtonState(inputs, button, settings);
    });
  });
}

export function clearValidation(form, settings) {
  const { inputs, errors, button } = getFormElements(form, settings);
  if (!inputs.length) return;
  inputs.forEach((input, index) => {
    input.defaultValue = input.value;
    hideInputError(input, errors[index], settings);
  });
  disableSubmitButton(button, settings);
}

export function enableValidation(settings) {
  document
    .querySelectorAll(settings.formSelector)
    .forEach((form) => setEventListeners(form, settings));
}
