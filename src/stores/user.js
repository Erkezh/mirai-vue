import { defineStore } from "pinia";
import axios from "axios";

export const useUserStore = defineStore("user", {
  state: () => ({
    token: localStorage.getItem("token") || null,
    user: JSON.parse(localStorage.getItem("user") || "null"),
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
  },

  actions: {
    setAuth(token, user) {
      this.token = token;
      this.user = user;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // ставим токен во ВСЕ будущие axios запросы
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    },

    logout() {
      this.token = null;
      this.user = null;

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      delete axios.defaults.headers.common["Authorization"];
    },
  },
});

// если после перезагрузки уже есть токен — подставляем
if (localStorage.getItem("token")) {
  axios.defaults.headers.common["Authorization"] =
    `Bearer ${localStorage.getItem("token")}`;
}
