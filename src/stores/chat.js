// src/stores/chat.js
import { defineStore } from "pinia";
import axios from "axios";
import { useUserStore } from "@/stores/user";

const API_BASE = "http://146.103.117.133:8001";

export const useChatStore = defineStore("chat", {
  state: () => ({
    messages: [], // { role: 'user'|'assistant', text, time?, id? }
    loading: false
  }),

  actions: {
    // формируем ключ для localStorage на основе текущего пользователя
    _getStorageKey() {
      try {
        const userStore = useUserStore();
        const uid = userStore?.user?.id ?? "guest";
        return `chat_messages_user_${uid}`;
      } catch {
        return "chat_messages_user_guest";
      }
    },

    // сохраняем в localStorage только нужное
    _saveToLocal() {
      try {
        const key = this._getStorageKey();
        const clean = this.messages.map(({ role, text, time, id }) => ({ role, text, time, id }));
        localStorage.setItem(key, JSON.stringify(clean));
      } catch (e) {
        console.error("chat: save local failed", e);
      }
    },

    _loadFromLocal() {
      try {
        const key = this._getStorageKey();
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr)) return [];
        return arr;
      } catch (e) {
        console.error("chat: load local failed", e);
        return [];
      }
    },

    // Нормализация server -> internal
    _normalizeServerItem(item) {
      return {
        id: item.id ?? null,
        role: item.is_ai ? "assistant" : "user",
        text: item.content ?? item.message ?? item.text ?? "",
        time: item.created_at ?? item.timestamp ?? null
      };
    },

    // Загружаем историю с сервера. Возвращает true если успешно
    async loadFromServer() {
      try {
        const res = await axios.get(`${API_BASE}/api/chat/history`);
        const data = Array.isArray(res.data) ? res.data : (res.data?.messages ?? res.data?.data ?? []);
        const normalized = (data || []).map(this._normalizeServerItem);
        // dedupe by id or text
        const seen = new Set();
        const out = [];
        for (const m of normalized) {
          const key = m.id ?? (m.role + "||" + (m.text || "").slice(0, 200));
          if (seen.has(key)) continue;
          seen.add(key);
          out.push(m);
        }
        this.messages = out;
        this._saveToLocal();
        return true;
      } catch (e) {
        console.warn("chat: loadFromServer failed", e);
        return false;
      }
    },

    // Инициализация: пробуем сервер, иначе локал
    async init() {
      const ok = await this.loadFromServer();
      if (!ok) {
        // fallback: local
        const local = this._loadFromLocal();
        this.messages = local;
      }
    },

    // Показываем loading-строку (typing)
    _makeLoadingMsg() {
      return {
        id: `loading_${Date.now()}`,
        role: "assistant",
        text: "Печатает...",
        time: new Date().toISOString(),
        _isLoading: true
      };
    },

    // Отправка сообщения: центральная точка логики
    async sendMessage(text) {
      if (!text || typeof text !== "string") return;

      this.loading = true;

      // 1) Добавляем user-ответ локально
      const userMsg = { id: `u_${Date.now()}`, role: "user", text, time: new Date().toISOString() };
      this.messages.push(userMsg);
      this._saveToLocal();

      // 2) Добавляем loading
      const loadingMsg = this._makeLoadingMsg();
      this.messages.push(loadingMsg);
      this._saveToLocal();

      try {
        // 3) Отправляем на сервер
        // backend ожидает { content: text } (смотри твой API)
        const res = await axios.post(`${API_BASE}/api/chat`, { content: text });

        // Попробуем извлечь ответ
        // сервер в /docs возвращал: { id, content, is_ai, created_at }
        const content = res.data?.content ?? res.data?.answer ?? res.data?.message ?? "";

        // 4) Удаляем loading
        const li = this.messages.findIndex(m => m._isLoading);
        if (li !== -1) this.messages.splice(li, 1);

        // 5) Добавляем ответ ассистента (серверный)
        const assistantMsg = { id: res.data?.id ?? `a_${Date.now()}`, role: "assistant", text: content || "(пустой ответ)", time: res.data?.created_at ?? new Date().toISOString() };
        this.messages.push(assistantMsg);

        // 6) Сохраняем
        this._saveToLocal();

        this.loading = false;
        return content;
      } catch (err) {
        console.error("chat: sendMessage error", err);

        // очистка loading
        const li = this.messages.findIndex(m => m._isLoading);
        if (li !== -1) this.messages.splice(li, 1);

        // push error message
        this.messages.push({ id: `err_${Date.now()}`, role: "assistant", text: "Ошибка сети. Попробуй ещё раз.", time: new Date().toISOString() });
        this._saveToLocal();

        this.loading = false;
        throw err;
      }
    },

    // Очистка истории для текущего пользователя
    clearMessages() {
      this.messages = [];
      try {
        const key = this._getStorageKey();
        localStorage.removeItem(key);
      } catch {}
    }
  }
});
