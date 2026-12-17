const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");

export function setLikeButtonDisabled({ button }, disabled) {
  button.disabled = disabled;
}

export function renderLikes({ button, count }, { likes }, userId) {
  const isLiked = likes.some((user) => user._id === userId);
  button.classList.toggle("card__like-button_is-active", isLiked);
  button.setAttribute("aria-pressed", String(isLiked));
  count.textContent = likes.length;
}

export function deleteCard(element) {
  element.remove();
}

export function createCardElement(
  card,
  userId,
  { onPreview, onLike, onDelete, onInfo },
) {
  const { _id: cardId, name, link, owner } = card;
  const element = cardTemplate.cloneNode(true);
  const title = element.querySelector(".card__title");
  const image = element.querySelector(".card__image");
  const removeButton = element.querySelector(
    ".card__control-button_type_delete",
  );
  const infoButton = element.querySelector(".card__control-button_type_info");
  const controls = {
    button: element.querySelector(".card__like-button"),
    count: element.querySelector(".card__like-count"),
  };

  title.textContent = name;
  image.alt = name;
  image.src = link;
  renderLikes(controls, card, userId);

  controls.button.addEventListener("click", () => {
    const isLiked = controls.button.getAttribute("aria-pressed") === "true";
    onLike(cardId, controls, isLiked);
  });

  if (userId === owner._id) {
    removeButton.addEventListener("click", () => onDelete(cardId, element));
  } else {
    removeButton.remove();
  }

  image.addEventListener("click", () => onPreview({ name, link }));
  infoButton.addEventListener("click", () => onInfo(cardId));

  return element;
}
