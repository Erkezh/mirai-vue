// src/stores/checkin.js
import { defineStore } from "pinia";
import axios from "axios";
import { useUserStore } from "./user";

const API_BASE = "http://146.103.117.133:8001/api";

function authHeaders(userStore) {
  const token = userStore?.token || localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Checkin store
 * Методы:
 * - sendCheckin(payload)         POST /api/checkins
 * - getCheckins(skip, limit)     GET  /api/checkins
 * - getCheckin(id)               GET  /api/checkins/:id
 * - updateCheckin(id, payload)   PUT  /api/checkins/:id
 * - deleteCheckin(id)            DELETE /api/checkins/:id
 */
export const useCheckinStore = defineStore("checkin", {
  state: () => ({
    lastAnalysis: null, // последний ai_response после отправки
  }),

  actions: {
    /**
     * Создает новый чек-ин.
     * @param {Object} payload - тело запроса для POST /api/checkins
     * @returns {Object} - ответ API (объект созданного чек-ина)
     */
    async sendCheckin(payload) {
      const userStore = useUserStore();
      try {
        const res = await axios.post(`${API_BASE}/checkins`, payload, {
          headers: {
            ...authHeaders(userStore),
            "Content-Type": "application/json",
          },
        });

        // Сохраняем ai_response (если есть)
        this.lastAnalysis = res.data?.ai_response ?? null;
        return res.data;
      } catch (err) {
        console.error("sendCheckin error:", err.response?.data ?? err.message ?? err);
        // Бросаем упрощённую ошибку с полезным текстом
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Ошибка при отправке чек-ина";
        throw new Error(message);
      }
    },

    /**
     * Получает список чек-инов.
     * @param {number} skip
     * @param {number} limit
     * @returns {Array} - массив чек-инов
     */
    async getCheckins(skip = 0, limit = 30) {
      const userStore = useUserStore();
      try {
        const res = await axios.get(`${API_BASE}/checkins`, {
          headers: {
            ...authHeaders(userStore),
            Accept: "application/json",
          },
          params: { skip, limit },
        });
        return res.data;
      } catch (err) {
        console.error("getCheckins error:", err.response?.data ?? err.message ?? err);
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Ошибка при получении истории чек-инов";
        throw new Error(message);
      }
    },

    /**
     * Получить один чек-ин по id.
     * @param {number|string} id
     * @returns {Object}
     */
    async getCheckin(id) {
      if (!id) throw new Error("getCheckin: id обязателен");
      const userStore = useUserStore();
      try {
        const res = await axios.get(`${API_BASE}/checkins/${id}`, {
          headers: authHeaders(userStore),
        });
        return res.data;
      } catch (err) {
        console.error("getCheckin error:", err.response?.data ?? err.message ?? err);
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Ошибка при получении чек-ина";
        throw new Error(message);
      }
    },

    /**
     * Обновляет существующий чек-ин.
     * @param {number|string} id
     * @param {Object} payload
     * @returns {Object}
     */
    async updateCheckin(id, payload) {
      if (!id) throw new Error("updateCheckin: id обязателен");
      const userStore = useUserStore();
      try {
        const res = await axios.put(`${API_BASE}/checkins/${id}`, payload, {
          headers: {
            ...authHeaders(userStore),
            "Content-Type": "application/json",
          },
        });
        return res.data;
      } catch (err) {
        console.error("updateCheckin error:", err.response?.data ?? err.message ?? err);
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Ошибка при обновлении чек-ина";
        throw new Error(message);
      }
    },

    /**
     * Удаляет чек-ин по id.
     * @param {number|string} id
     * @returns {void}
     */
    async deleteCheckin(id) {
      if (!id) throw new Error("deleteCheckin: id обязателен");
      const userStore = useUserStore();
      try {
        const res = await axios.delete(`${API_BASE}/checkins/${id}`, {
          headers: authHeaders(userStore),
        });
        return res.data;
      } catch (err) {
        console.error("deleteCheckin error:", err.response?.data ?? err.message ?? err);
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Ошибка при удалении чек-ина";
        throw new Error(message);
      }
    },
  },
});
