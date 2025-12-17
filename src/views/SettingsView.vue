<template>
  <div class="flex h-screen bg-white">
    <!-- Sidebar -->
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <!-- Main column -->
    <div class="flex-1 flex flex-col lg:ml-64">
      <!-- FIXED HEADER -->
      <header
        class="h-14 flex items-center px-4 border-b bg-white fixed top-0 left-0 right-0 lg:left-64 z-20"
      >
        <button class="lg:hidden p-2 mr-3" @click="sidebarOpen = true">
          <img src="@/assets/icons/burger.svg" class="w-6 h-6" />
        </button>
        <h1 class="text-lg font-thin">Настройки</h1>
      </header>

      <!-- Main content -->
      <div class="flex-1 flex flex-col px-8 py-6 pt-20 overflow-y-auto">

        <!-- Смена пароля (UI) -->
        <section class="mb-5">
          <h2 class="text-lg font-medium mb-4">Смена пароля</h2>
          <div class="flex flex-col gap-4">
            <div class="flex flex-col lg:flex-row gap-4">
              <input
                v-model="password.current"
                type="password"
                placeholder="Текущий пароль"
                class="flex-1 rounded-full border px-4 py-3"
              />
              <input
                v-model="password.newPass"
                type="password"
                placeholder="Новый пароль"
                class="flex-1 rounded-full border px-4 py-3"
              />
            </div>
            <input
              v-model="password.repeat"
              type="password"
              placeholder="Повторить новый пароль"
              class="rounded-full border px-4 py-3"
            />
            <button
              @click="updatePassword"
              class="self-start bg-gray-400 text-white px-6 py-3 rounded-full"
            >
              Обновить
            </button>
          </div>
        </section>

        <hr class="my-8" />

        <!-- Конфиденциальность -->
        <section class="mb-5">
          <h2 class="text-lg font-medium mb-4">Конфиденциальность</h2>
          <p class="border rounded-full p-5 text-gray-600">
            Мы бережно относимся к данным. Отправляя записи, вы даете согласие
            на их обработку для персональных рекомендаций.
          </p>
        </section>

        <hr class="my-8" />

        <!-- Выйти из системы -->
        <section class="mb-5 lg:flex items-center justify-between">
          <h2 class="text-lg font-medium pb-3">Выйти из системы?</h2>
          <button
            @click="logout"
            class="bg-black text-white px-6 py-3 rounded-full"
          >
            Выйти
          </button>
        </section>

        <hr class="my-8" />

        <!-- Удаление аккаунта -->
        <section class="mb-5 lg:flex items-center justify-between">
          <p class="text-gray-700 pb-3">Удаление аккаунта безвозвратно удалит ваши записи.</p>
          <button
            @click="deleteAccount"
            class="bg-red-400 text-white px-6 py-3 rounded-full"
          >
            Удалить аккаунт
          </button>
        </section>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import Sidebar from '@/components/Sidebar.vue'

const sidebarOpen = ref(false)

const password = ref({
  current: '',
  newPass: '',
  repeat: ''
})

// Токен авторизации
const token = localStorage.getItem('token')

// Настройка axios
const api = axios.create({
  baseURL: 'http://146.103.117.133:8001',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})

// Смена пароля пока недоступна
const updatePassword = () => {
  alert('Функция смены пароля пока недоступна на сервере.')
}

// Логаут
const logout = async () => {
  try {
    await api.post('/api/auth/logout') // новый путь
    localStorage.removeItem('token')
    alert('Вы вышли из системы')
    window.location.href = '/login'
  } catch (err) {
    console.error('Ошибка logout:', err.response?.data || err)
    alert('Ошибка при выходе')
  }
}

// Удаление аккаунта
const deleteAccount = async () => {
  if (!confirm('Вы уверены, что хотите удалить аккаунт? Это действие нельзя отменить!')) return

  try {
    await api.delete('/api/auth/delete-account') // новый путь
    localStorage.removeItem('token')
    alert('Аккаунт удален')
    window.location.href = '/register'
  } catch (err) {
    console.error('Ошибка deleteAccount:', err.response?.data || err)
    alert('Ошибка при удалении аккаунта')
  }
}
</script>
