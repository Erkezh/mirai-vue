<template>
  <div>
    <!-- Тёмный фон (только на мобилках) -->
    <div
      v-if="open"
      class="fixed inset-0 bg-black bg-opacity-40 z-30 lg:hidden"
      @click="emitClose"
    ></div>

    <aside
      class="fixed inset-y-0 left-0 w-64 border-r p-4 z-40 transform transition-transform duration-300 bg-white lg:translate-x-0 flex flex-col"
      :class="open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    >
      <!-- Лого -->
      <div class="flex items-center gap-2 mb-8 mt-2">
        <img
          src="@/assets/Mirai_logo_star.svg"
          alt="Logo Icon"
          class="w-6 h-6"
        />
        <span class="text-3xl font-logo">mirai</span>
      </div>

      <!-- Навигация -->
      <nav class="flex flex-col gap-2">
        <RouterLink
          to="/"
          class="flex items-center gap-3 px-3 py-2 rounded transition-colors"
          :class="isActive('/') ? 'bg-gray-200' : 'hover:bg-gray-300'"
          @click="emitClose"
        >
          <img src="@/assets/icons/home.svg" class="w-5 h-5" alt="Home" />
          <span class="text-base">Настроение</span>
        </RouterLink>

        <RouterLink
          to="/ai-dialog"
          class="flex items-center gap-3 px-3 py-2 rounded transition-colors"
          :class="isActive('/ai-dialog') ? 'bg-gray-200' : 'hover:bg-gray-300'"
          @click="emitClose"
        >
          <img
            src="@/assets/icons/chat.svg"
            class="w-5 h-5"
            alt="AI Assistant"
          />
          <span class="text-base">AI-ассистент</span>
        </RouterLink>

        <RouterLink
          to="/history"
          class="flex items-center gap-3 px-3 py-2 rounded transition-colors"
          :class="isActive('/history') ? 'bg-gray-200' : 'hover:bg-gray-300'"
          @click="emitClose"
        >
          <img src="@/assets/icons/history.svg" class="w-5 h-5" alt="History" />
          <span class="text-base">История</span>
        </RouterLink>

        <RouterLink
          to="/settings"
          class="flex items-center gap-3 px-3 py-2 rounded transition-colors"
          :class="isActive('/settings') ? 'bg-gray-200' : 'hover:bg-gray-300'"
          @click="emitClose"
        >
          <img
            src="@/assets/icons/settings.svg"
            class="w-5 h-5"
            alt="Settings"
          />
          <span class="text-base">Настройки</span>
        </RouterLink>
      </nav>

      <!-- Нижний блок с именем пользователя -->
      <!-- Нижний блок с именем пользователя -->
      <div class="mt-auto pt-4 border-t">
        <div class="flex items-center gap-3 px-2 py-2">
          <img src="@/assets/icons/user.svg" alt="User" class="w-5 h-5" />
          <span class="text-base font-medium text-gray-800">{{
            displayName
          }}</span>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, RouterLink } from "vue-router";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close"]);

const route = useRoute();
const isActive = (path) => route.path === path;

const emitClose = () => emit("close");

/**
 * Best-effort получение профиля пользователя:
 * - Ищем в localStorage под разными ключами
 * - Если есть token и он JWT — пробуем распарсить payload
 */
const tryParseJSON = (str) => {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
};

const extractFromObject = (obj) => {
  if (!obj || typeof obj !== "object") return {};
  const keys = Object.keys(obj);
  // возможные поля
  const name =
    obj.name ||
    obj.fullName ||
    obj.full_name ||
    obj.username ||
    obj.displayName ||
    obj.firstName ||
    obj.lastName;
  const email = obj.email || obj.mail;
  return { name, email };
};

const getProfileFromLocalStorage = () => {
  const keysToTry = [
    "user",
    "profile",
    "user_profile",
    "userData",
    "auth_user",
    "me",
  ];
  for (const key of keysToTry) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    const parsed = tryParseJSON(raw);
    if (parsed) {
      const { name, email } = extractFromObject(parsed);
      if (name || email) return { name, email };
    } else {
      // raw string (maybe just name or email)
      if (raw.includes("@")) return { name: null, email: raw };
      return { name: raw, email: null };
    }
  }
  return { name: null, email: null };
};

const getProfileFromToken = () => {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("auth_token");
  if (!token) return { name: null, email: null };
  const parts = token.split(".");
  if (parts.length < 2) return { name: null, email: null };
  try {
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    const { name, email } = extractFromObject(payload);
    return { name, email };
  } catch {
    return { name: null, email: null };
  }
};

const profileFromLS = getProfileFromLocalStorage();
const profileFromToken = getProfileFromToken();

const displayName = computed(() => {
  return (
    profileFromLS.name ||
    profileFromToken.name ||
    profileFromLS.email ||
    "Профиль"
  );
});

const email = computed(() => {
  return profileFromLS.email || profileFromToken.email || "";
});
</script>
