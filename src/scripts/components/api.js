const config = {
  baseUrl: "https://mesto.nomoreparties.co/v1/apf-cohort-203",
  headers: {
    authorization: "67c39ffb-ca5f-4c43-8cc3-443d99e084f5",
    "Content-Type": "application/json",
  },
};

const getResponseData = (response) =>
  response.ok
    ? response.json()
    : Promise.reject(new Error(`Ошибка: ${response.status}`));

function request(path, method = "GET", data) {
  return fetch(`${config.baseUrl}${path}`, {
    method,
    headers: config.headers,
    body: JSON.stringify(data),
  }).then(getResponseData);
}

export const getUserInfo = () => request("/users/me");

export const getCardList = () => request("/cards");

export const setUserInfo = ({ name, about }) =>
  request("/users/me", "PATCH", { name, about });

export const setUserAvatar = (avatar) =>
  request("/users/me/avatar", "PATCH", { avatar });

export const addCard = ({ name, link }) =>
  request("/cards", "POST", { name, link });

export const removeCard = (cardId) =>
  request(`/cards/${encodeURIComponent(cardId)}`, "DELETE");

export const changeLikeCardStatus = (cardId, isLiked) =>
  request(
    `/cards/likes/${encodeURIComponent(cardId)}`,
    isLiked ? "DELETE" : "PUT",
  );
