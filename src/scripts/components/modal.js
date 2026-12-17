function handleEscape(event) {
  if (event.key === "Escape") {
    const popup = document.querySelector(".popup_is-opened");
    if (popup) closeModalWindow(popup);
  }
}

export function openModalWindow(popup) {
  const activePopup = document.querySelector(".popup_is-opened");
  if (activePopup) {
    closeModalWindow(activePopup);
  }
  popup.classList.add("popup_is-opened");
  document.addEventListener("keydown", handleEscape);
}

export function closeModalWindow(popup) {
  if (!popup.classList.contains("popup_is-opened")) return;
  popup.classList.remove("popup_is-opened");
  document.removeEventListener("keydown", handleEscape);
}

export function setCloseModalWindowEventListeners(popup) {
  const closeButton = popup.querySelector(".popup__close");
  closeButton.addEventListener("click", () => closeModalWindow(popup));
  popup.addEventListener("click", (event) => {
    if (event.target === popup) closeModalWindow(popup);
  });
}
