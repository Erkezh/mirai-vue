<template>
  <div class="flex items-center justify-center min-h-screen">
  <div class="register-container flex flex-col items-center gap-2">
    <div class="flex items-center gap-2">
      <img src="@/assets/Mirai_logo_star.svg" alt="Logo Icon" class="w-6 h-6" />
      <span class="text-3xl font-logo">mirai</span>
    </div>

    <h1 class="font-bold text-2xl md:text-3xl xl:text-4xl">Добро пожаловать!</h1>
    <p class="text-center text-xs md:text-base ">Онлайн-пространство для быстрых записей о своём состоянии без лишней нагрузки.</p>

    <form @submit.prevent="handleRegister" class="flex flex-col gap-5 p-5 w-full">
      <input class="p-3 border rounded-full"
        v-model="full_name"
        type="text"
        placeholder="Полное имя"
        required
      />
      <input class="p-3 border rounded-full" v-model="email" type="email" placeholder="Email" required />
      <input class="p-3 border rounded-full" v-model="password" type="password" placeholder="Пароль" required />

      <p v-if="error" class="error text-red-400 italic">{{ error }}</p>

      <button class="p-3 bg-black rounded-full text-white text-l hover:bg-gray-900 transition ease-in-out duration-300" type="submit" :disabled="loading">
        {{ loading ? "Создание..." : "Создать аккаунт" }}
      </button>
    </form>

    

    <p class="link">
      Уже есть аккаунт? <span class="underline"><router-link to="/login">Войти</router-link></span>
    </p>
  </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const full_name = ref("");
const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref("");

const router = useRouter(); // 👉 правильный редирект ВМЕСТО window.location

const handleRegister = async () => {
  loading.value = true;
  error.value = "";

  try {
    const res = await fetch("http://146.103.117.133:8001/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: full_name.value,
        email: email.value,
        password: password.value,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      error.value = data.detail || "Ошибка регистрации";
      loading.value = false;
      return;
    }

    console.log("Успешная регистрация:", data);

    // 👉 После регистрации отправляем на логин
    router.push("/login");
  } catch (e) {
    error.value = "Проблема с сервером";
  }

  loading.value = false;
};
</script>

<style scoped>
</style>
