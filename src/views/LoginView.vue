<template>
  <div class="flex items-center justify-center min-h-screen">
  <div class="login-container flex flex-col items-center gap-2">
    <div class="flex items-center gap-2">
      <img src="@/assets/Mirai_logo_star.svg" alt="Logo Icon" class="w-6 h-6" />
      <span class="text-3xl font-logo">mirai</span>
    </div>
    <h1 class="font-bold text-2xl md:text-3xl xl:text-4xl">С возвращением!</h1>
    <p class="text-center text-xs md:text-base w-4/5">Твой день начинается с понимания себя. Продолжай отслеживать настроение там, где оно в безопасности.</p>
    <form @submit.prevent="handleLogin" class="flex flex-col gap-5 p-5 w-4/5">
      <input class="p-3 border rounded-full" v-model="email" type="email" placeholder="Email" required />
      <input class="p-3 border rounded-full" v-model="password" type="password" placeholder="Пароль" required />
      <p v-if="error" class="error text-red-400 italic">{{ error }}</p>
      <button class="p-3 bg-black rounded-full text-white text-l hover:bg-gray-900 transition ease-in-out duration-300" type="submit" :disabled="loading">
        {{ loading ? "Входим..." : "Войти" }}
      </button>
    </form>
    

    <p class="link">
      Нет аккаунта? <span class="underline"><router-link to="/register">Создать аккаунт.</router-link></span>
    </p>
  </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useUserStore } from "@/stores/user";
import { useRouter } from "vue-router";

const userStore = useUserStore();
const router = useRouter();

const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref("");

const handleLogin = async () => {
  loading.value = true;
  error.value = "";

  try {
    const res = await fetch("http://146.103.117.133:8001/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.value, password: password.value })
    });

    const data = await res.json();

    if (!res.ok) {
      error.value = data.detail || "Неверный логин или пароль";
      loading.value = false;
      return;
    }

    // Сохраняем токен и юзера
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("user", JSON.stringify(data.user));

    userStore.setAuth(data.access_token, data.user);

    router.push("/"); // редирект на домашнюю страницу

  } catch (e) {
    error.value = "Ошибка сервера";
  } finally {
    loading.value = false;
  }
};
</script>
