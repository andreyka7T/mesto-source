let activePopup = null;

function handleEscape(event) {
  if (event.key === "Escape") {
    closeModalWindow(activePopup);
  }
}

export function openModalWindow(popup) {
  if (activePopup) {
    closeModalWindow(activePopup);
  }
  activePopup = popup;
  popup.classList.add("popup_is-opened");
  document.addEventListener("keydown", handleEscape);
}

export function closeModalWindow(popup) {
  if (activePopup !== popup) return;
  popup.classList.remove("popup_is-opened");
  document.removeEventListener("keydown", handleEscape);
  activePopup = null;
}

export function setCloseModalWindowEventListeners(popup) {
  const closeButton = popup.querySelector(".popup__close");
  closeButton.addEventListener("click", () => closeModalWindow(popup));
  popup.addEventListener("click", (event) => {
    if (event.target === popup) closeModalWindow(popup);
  });
}
