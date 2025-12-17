<template>
  <div class="flex h-screen overflow-hidden">
    <!-- Sidebar -->
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <!-- Main area -->
    <div class="flex-1 flex flex-col lg:ml-64 bg-white">
      <!-- HEADER -->
      <header
        class="flex items-center gap-2 px-3 py-2 bg-white border-b text-base sm:text-xl md:text-xl font-thin"
      >
        <!-- BURGER (mobile only, centered) -->
        <button
          class="lg:hidden p-2 bg-white  active:scale-95"
          @click="sidebarOpen = true"
        >
          <img src="@/assets/icons/burger.svg" class="w-6 h-6" />
        </button>

        <!-- TEXT BLOCK (title + date) -->
        <div class="flex flex-col ml-2">
          <h1 class="leading-none">Как ты себя чувствуешь?</h1>
          <span
            class="text-xs sm:text-sm md:text-base text-gray-500 leading-none"
          >
            {{ today }}
          </span>
        </div>
      </header>

      <!-- CONTENT -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
          <!-- LEFT: эмоция / слайдер -->
          <div class="flex items-center justify-center">
            <div class="scale-90 sm:scale-85 md:scale-100">
              <EmotionSlider v-model="mood_score" />
            </div>
          </div>

          <!-- RIGHT: поля -->
          <div class="space-y-6 sm:space-y-8 text-sm sm:text-base">
            <!-- Сколько спал -->
            <div>
              <div class="font-semibold mb-2">Сколько ты спал(а)?</div>
              <div class="flex items-center gap-2 flex-wrap">
                <span>с</span>
                <input
                  v-model="sleep_start"
                  type="time"
                  class="border rounded-full px-3 py-1 w-28"
                />
                <span>до</span>
                <input
                  v-model="sleep_end"
                  type="time"
                  class="border rounded-full px-3 py-1 w-28"
                />
              </div>
            </div>

            <!-- Самочувствие -->
            <div>
              <div class="font-semibold mb-2">Самочувствие</div>
              <div class="flex gap-2 flex-wrap">
                <button
                  @click="has_fatigue = !has_fatigue"
                  :class="buttonState(has_fatigue)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Усталость
                </button>

                <button
                  @click="has_pain = !has_pain"
                  :class="buttonState(has_pain)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Боль
                </button>

                <button
                  @click="has_anxiety = !has_anxiety"
                  :class="buttonState(has_anxiety)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Тревога
                </button>

                <button
                  @click="has_apatia = !has_apatia"
                  :class="buttonState(has_apatia)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Апатия
                </button>

                <button
                  @click="has_razbitost = !has_razbitost"
                  :class="buttonState(has_razbitost)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Разбитость
                </button>

                <button
                  @click="has_obychnoe = !has_obychnoe"
                  :class="buttonState(has_obychnoe)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Обычное
                </button>

                <button
                  @click="has_rasslablennost = !has_rasslablennost"
                  :class="buttonState(has_rasslablennost)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Расслабленность
                </button>

                <button
                  @click="has_energichnost = !has_energichnost"
                  :class="buttonState(has_energichnost)"
                  class="px-3 py-2 rounded-full text-sm"
                >
                  Энергичность
                </button>
              </div>
            </div>

            <!-- Важное событие -->
            <div>
              <div class="font-semibold mb-2">Произошло ли что-то важное?</div>
              <textarea
                v-model="significant_event"
                class="w-full border rounded-xl p-3 h-20 bg-gray-100 text-sm"
                placeholder="Опиши коротко..."
              />
            </div>

            <!-- Что помогло бы -->
            <div>
              <div class="font-semibold mb-2">Что помогло бы тебе?</div>
              <textarea
                v-model="what_would_help"
                class="w-full border rounded-xl p-3 h-20 bg-gray-100 text-sm"
                placeholder="Например: чашка чая, звонок другу…"
              />
            </div>
          </div>
        </div>

        <!-- SUBMIT -->
        <div class="mt-10 flex flex-col items-center">
          <button
            @click="submitCheckin"
            :disabled="isLoading"
            class="bg-black text-white px-8 sm:px-10 py-3 rounded-full text-base sm:text-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isLoading ? "Отправка..." : "Отправить" }}
          </button>

          <!-- ERROR -->
          <transition name="fade">
            <div
              v-if="errorMessage"
              class="mt-4 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg w-full max-w-md text-center text-sm sm:text-base"
            >
              {{ errorMessage }}
            </div>
          </transition>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useCheckinStore } from "@/stores/checkin";
import Sidebar from "@/components/Sidebar.vue";
import EmotionSlider from "@/components/EmotionSlider.vue";

const today = ref(
  new Date().toLocaleDateString("ru-RU", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
);

const sidebarOpen = ref(false);
const checkinStore = useCheckinStore();
const router = useRouter();
const buttonState = (active) =>
  active ? "bg-yellow-200 text-[#C89C34]" : "bg-gray-200";

// Поля
const mood_score = ref(0);
const sleep_start = ref("");
const sleep_end = ref("");
const has_pain = ref(false);
const has_fatigue = ref(false);
const has_anxiety = ref(false);
const has_apatia = ref(false);
const has_razbitost = ref(false);
const has_obychnoe = ref(false);
const has_rasslablennost = ref(false);
const has_energichnost = ref(false);
const significant_event = ref("");
const what_would_help = ref("");

// Статусы
const isLoading = ref(false);
const errorMessage = ref("");

// Функции
function calculateSleepHours() {
  const today = new Date().toISOString().split("T")[0];
  const startIso = new Date(`${today}T${sleep_start.value}:00`);
  const endIso = new Date(`${today}T${sleep_end.value}:00`);
  let hours = (endIso - startIso) / 1000 / 60 / 60;
  if (hours < 0) hours += 24;
  return Math.round(hours);
}

function validateFields() {
  if (!sleep_start.value || !sleep_end.value) {
    errorMessage.value = "Пожалуйста, укажи время сна!";
    return false;
  }
  errorMessage.value = "";
  return true;
}

const submitCheckin = async () => {
  if (isLoading.value) return;
  if (!validateFields()) return;

  isLoading.value = true;

  try {
    const today = new Date().toISOString().split("T")[0];
    const startIso = new Date(`${today}T${sleep_start.value}:00`).toISOString();
    const endIso = new Date(`${today}T${sleep_end.value}:00`).toISOString();
    const hours = calculateSleepHours();

    const payload = {
      mood_score: mood_score.value + 1,
      sleep_hours: hours,
      has_pain: has_pain.value,
      has_fatigue: has_fatigue.value,
      has_anxiety: has_anxiety.value,
      has_apatia: has_apatia.value,
      has_razbitost: has_razbitost.value,
      has_obychnoe: has_obychnoe.value,
      has_rasslablennost: has_rasslablennost.value,
      has_energichnost: has_energichnost.value,
      sleep_start: startIso,
      sleep_end: endIso,
      significant_event: significant_event.value,
      what_would_help: what_would_help.value,
    };

    await checkinStore.sendCheckin(payload);
    router.push("/ai-dialog");
  } catch (e) {
    errorMessage.value = "Ошибка при отправке. Попробуй ещё раз!";
    console.error(e);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
