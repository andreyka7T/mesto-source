import {
  enableValidation,
  clearValidation,
  disableSubmitButton,
  enableSubmitButton,
  toggleButtonState,
} from "./components/validation.js";
import {
  openModalWindow,
  closeModalWindow,
  setCloseModalWindowEventListeners,
} from "./components/modal.js";
import {
  createCardElement,
  renderLikes,
  setLikeButtonDisabled,
  deleteCard,
} from "./components/card.js";
import {
  getUserInfo,
  getCardList,
  setUserInfo,
  setUserAvatar,
  addCard,
  removeCard,
  changeLikeCardStatus,
} from "./components/api.js";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

const popups = document.querySelectorAll(".popup");
const statusMessage = document.querySelector(".status");
const placesList = document.querySelector(".places__list");
const profile = document.querySelector(".profile");
const profileTitle = profile.querySelector(".profile__title");
const profileDescription = profile.querySelector(".profile__description");
const profileAvatar = profile.querySelector(".profile__image");
const editButton = profile.querySelector(".profile__edit-button");
const addButton = profile.querySelector(".profile__add-button");

const profilePopup = document.querySelector(".popup_type_edit");
const avatarPopup = document.querySelector(".popup_type_edit-avatar");
const cardPopup = document.querySelector(".popup_type_new-card");
const removePopup = document.querySelector(".popup_type_remove-card");
const nameInput = profilePopup.querySelector(".popup__input_type_name");
const descriptionInput = profilePopup.querySelector(
  ".popup__input_type_description",
);
const avatarInput = avatarPopup.querySelector(".popup__input_type_avatar");
const cardNameInput = cardPopup.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardPopup.querySelector(".popup__input_type_url");

const imagePopup = document.querySelector(".popup_type_image");
const imageElement = imagePopup.querySelector(".popup__image");
const imageCaption = imagePopup.querySelector(".popup__caption");
const infoPopup = document.querySelector(".popup_type_info");
const infoList = infoPopup.querySelector(".popup__info");
const usersList = infoPopup.querySelector(".popup__list");
const definitionTemplate = document.querySelector(
  "#popup-info-definition-template",
).content;
const userTemplate = document.querySelector(
  "#popup-info-user-preview-template",
).content;

let userId;
let selectedCard;
let infoRequestId = 0;

function renderProfile({ name, about }) {
  profileTitle.textContent = name;
  profileDescription.textContent = about;
}

function renderAvatar({ avatar }) {
  profileAvatar.style.backgroundImage = `url(${JSON.stringify(avatar)})`;
}

function handlePreviewPicture({ name, link }) {
  infoRequestId++;
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imagePopup);
}

function createInfoString(label, value) {
  const row = definitionTemplate.cloneNode(true);
  row.querySelector(".popup__info-term").textContent = label;
  row.querySelector(".popup__info-description").textContent = value;
  return row;
}

function createUserPreview({ name }) {
  const preview = userTemplate.cloneNode(true);
  preview.querySelector(".popup__list-item").textContent = name;
  return preview;
}

function formatDate(date) {
  return date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function renderCardInfo({ name, owner, createdAt, likes }) {
  infoList.replaceChildren(
    createInfoString("Описание", name),
    createInfoString("Дата создания", formatDate(new Date(createdAt))),
    createInfoString("Владелец", owner.name),
    createInfoString("Количество лайков", likes.length),
  );
  usersList.replaceChildren(...likes.map(createUserPreview));
}

function handleInfoClick(cardId) {
  const requestId = ++infoRequestId;
  statusMessage.textContent = "";
  getCardList()
    .then((cards) => {
      if (requestId !== infoRequestId) return;
      const card = cards.find((item) => item._id === cardId);
      if (!card) {
        statusMessage.textContent = "Карточка больше недоступна.";
        return;
      }
      renderCardInfo(card);
      openModalWindow(infoPopup);
    })
    .catch((error) => {
      if (requestId === infoRequestId) {
        statusMessage.textContent =
          "Не удалось загрузить статистику. " + error.message;
      }
    });
}

function handleLikeClick(cardId, controls, isLiked) {
  setLikeButtonDisabled(controls, true);
  statusMessage.textContent = "";
  changeLikeCardStatus(cardId, isLiked)
    .then((card) => renderLikes(controls, card, userId))
    .catch((error) => {
      statusMessage.textContent = "Не удалось обновить лайк. " + error.message;
    })
    .finally(() => {
      setLikeButtonDisabled(controls, false);
    });
}

function handleDeleteClick(cardId, element) {
  if (openRemoveForm()) selectedCard = { cardId, element };
}

function buildCard(data) {
  return createCardElement(data, userId, {
    onPreview: handlePreviewPicture,
    onLike: handleLikeClick,
    onDelete: handleDeleteClick,
    onInfo: handleInfoClick,
  });
}

function fillProfileForm() {
  nameInput.value = profileTitle.textContent;
  descriptionInput.value = profileDescription.textContent;
}

function setLoading(form, button, inputs, isLoading, label) {
  button.textContent = label;
  form.setAttribute("aria-busy", String(isLoading));
  inputs.forEach((input) => {
    input.readOnly = isLoading;
  });
  if (isLoading) {
    disableSubmitButton(button, validationSettings);
  } else if (inputs.length) {
    toggleButtonState(inputs, button, validationSettings);
  } else {
    enableSubmitButton(button, validationSettings);
  }
}

function setupForm(popup, { loadingText, prepare, send, onSuccess }) {
  const form = popup.querySelector(validationSettings.formSelector);
  const inputs = Array.from(form.querySelectorAll(validationSettings.inputSelector));
  const button = form.querySelector(validationSettings.submitButtonSelector);
  const errorMessage = form.querySelector(".request-error");
  const buttonText = button.textContent.trim();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (form.getAttribute("aria-busy") === "true") return;
    if (button.disabled) return;
    errorMessage.textContent = "";
    setLoading(form, button, inputs, true, loadingText);
    send()
      .then((result) => {
        onSuccess(result);
        closeModalWindow(popup);
      })
      .catch((error) => {
        errorMessage.textContent =
          "Не удалось выполнить запрос. " + error.message;
      })
      .finally(() => setLoading(form, button, inputs, false, buttonText));
  });

  return function openForm() {
    if (form.getAttribute("aria-busy") === "true") return false;
    infoRequestId++;
    form.reset();
    if (prepare) prepare();
    if (inputs.length) clearValidation(form, validationSettings);
    errorMessage.textContent = "";
    openModalWindow(popup);
    return true;
  };
}

const openProfileForm = setupForm(profilePopup, {
  loadingText: "Сохранение...",
  prepare: fillProfileForm,
  send: () =>
    setUserInfo({ name: nameInput.value, about: descriptionInput.value }),
  onSuccess: renderProfile,
});

const openAvatarForm = setupForm(avatarPopup, {
  loadingText: "Сохранение...",
  send: () => setUserAvatar(avatarInput.value),
  onSuccess: renderAvatar,
});

const openCardForm = setupForm(cardPopup, {
  loadingText: "Создание...",
  send: () => addCard({ name: cardNameInput.value, link: cardLinkInput.value }),
  onSuccess: (card) => placesList.prepend(buildCard(card)),
});

const openRemoveForm = setupForm(removePopup, {
  loadingText: "Удаление...",
  send: () => removeCard(selectedCard.cardId),
  onSuccess: () => {
    deleteCard(selectedCard.element);
    selectedCard = null;
  },
});

editButton.addEventListener("click", openProfileForm);
profileAvatar.addEventListener("click", openAvatarForm);
addButton.addEventListener("click", openCardForm);
popups.forEach(setCloseModalWindowEventListeners);
enableValidation(validationSettings);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, user]) => {
    userId = user._id;
    renderProfile(user);
    renderAvatar(user);
    placesList.replaceChildren(...cards.map(buildCard));
    profile.hidden = false;
  })
  .catch((error) => {
    statusMessage.textContent =
      "Не удалось загрузить профиль и карточки. " + error.message;
  });
