<template>
  <div class="flex h-screen overflow-hidden bg-white">
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex-1 flex flex-col lg:ml-64">
      <header class="flex items-center gap-2 px-4 py-3 bg-white border-b">
        <button class="lg:hidden p-2 bg-white" @click="sidebarOpen = true">
          <img src="@/assets/icons/burger.svg" class="w-6 h-6" />
        </button>
        <h1 class="ml-2 text-xl font-thin">История настроений — {{ monthTitle }}</h1>
      </header>

      <main class="flex-1 p-6 overflow-y-auto">
        <div v-if="isLoading" class="flex items-center justify-center h-64 text-gray-500">Загрузка истории…</div>

        <div v-else-if="loadError" class="max-w-2xl mx-auto mt-8">
          <div class="bg-red-50 border border-red-200 p-4 rounded">
            <div class="font-semibold text-red-700 mb-2">Ошибка загрузки</div>
            <div class="text-sm text-gray-700 mb-3">{{ loadError }}</div>
            <button class="px-4 py-2 bg-black text-white rounded" @click="fetchCheckins">Повторить</button>
          </div>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- CALENDAR -->
          <div>
            <div class="flex items-center justify-between mb-4">
              <div class="flex gap-2">
                <button class="px-3 py-1 rounded bg-gray-100" @click="prevMonth">←</button>
                <button class="px-3 py-1 rounded bg-gray-100" @click="nextMonth">→</button>
              </div>
              <div class="text-sm text-gray-600">{{ monthTitle }}</div>
            </div>

            <div class="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 mb-2">
              <div v-for="d in weekDays" :key="d">{{ d }}</div>
            </div>

            <div class="grid grid-cols-7 gap-2">
              <div
                v-for="cell in monthMatrix"
                :key="cell.key"
                class="min-h-[96px] border rounded p-2 flex flex-col items-center"
                :class="{'bg-gray-50': !cell.inMonth}"
                @click="onCellClick(cell)"
              >
                <div class="w-full flex justify-center">
                  <div class="text-xs text-gray-500">{{ cell.dayNumber || '' }}</div>
                </div>

                <div class="mt-2 flex items-center justify-center">
                  <div class="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 overflow-hidden">
                    <img
                      v-if="cell.checkins && cell.checkins.length"
                      :src="cell.checkins[0].icon"
                      class="w-9 h-9 object-cover"
                      :alt="'emotion-' + (cell.dayNumber || '')"
                    />
                  </div>
                </div>

                <div class="mt-1 text-[11px] text-gray-400">
                  <span v-if="cell.checkins && cell.checkins.length > 1">{{ cell.checkins.length }}</span>
                </div>
              </div>
            </div>

            <div v-if="!isLoading && totalCheckins === 0" class="mt-4 text-center text-gray-500">
              Нет чек-инов за выбранный месяц.
            </div>
          </div>

          <!-- NEW: Simple (HTML/CSS) Chart -->
          <div class="bg-white p-4 rounded-xl shadow-sm">
            <h2 class="font-bold text-xl mb-10">Частота настроений за месяц</h2>
            <SimpleMoodChart :emotions="emotions" :counts="freqCounts" />
          </div>
        </div>
      </main>
    </div>

    <!-- MODAL: передаем массив чек-инов для выбранной даты -->
    <CheckinModal
      v-if="showModal"
      :checkins="selectedCheckins"
      @close="closeModal"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import axios from "axios";
import Sidebar from "@/components/Sidebar.vue";
import CheckinModal from "@/components/CheckinModal.vue";
import SimpleMoodChart from "@/components/SimpleMoodChart.vue";
import { useCheckinStore } from "@/stores/checkin";

const sidebarOpen = ref(false);
const showModal = ref(false);
const selectedCheckins = ref([]); // массив чек-инов для дня
const isLoading = ref(false);
const loadError = ref("");

const now = new Date();
const visibleYear = ref(now.getFullYear());
const visibleMonth = ref(now.getMonth());
const weekDays = ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];

const emotions = [
  { en: "very-bad", ru: "Очень плохо", img: new URL("@/assets/emotions/very-bad.svg", import.meta.url).href },
  { en: "meh", ru: "Никак", img: new URL("@/assets/emotions/meh.svg", import.meta.url).href },
  { en: "sad", ru: "Грустно", img: new URL("@/assets/emotions/sad.svg", import.meta.url).href },
  { en: "angry", ru: "Злюсь", img: new URL("@/assets/emotions/angry.svg", import.meta.url).href },
  { en: "anxious", ru: "Тревожно", img: new URL("@/assets/emotions/anxious.svg", import.meta.url).href },
  { en: "okay", ru: "Нормально", img: new URL("@/assets/emotions/okay.svg", import.meta.url).href },
  { en: "good", ru: "Хорошо", img: new URL("@/assets/emotions/good.svg", import.meta.url).href },
  { en: "confident", ru: "Уверенно", img: new URL("@/assets/emotions/confident.svg", import.meta.url).href },
  { en: "playful", ru: "Весело", img: new URL("@/assets/emotions/playful.svg", import.meta.url).href },
  { en: "amazing", ru: "Супер классно", img: new URL("@/assets/emotions/amazing.svg", import.meta.url).href }
];

// хранилище чек-инов и карта по датам
const checkinMap = reactive({});
const allCheckins = ref([]);

const chartData = reactive({ counts: Array(emotions.length).fill(0) });

const totalCheckins = computed(() => allCheckins.value.length);

const monthTitle = computed(() => {
  const d = new Date(visibleYear.value, visibleMonth.value, 1);
  return d.toLocaleString("ru-RU", { month: "long", year: "numeric" });
});

function dateToStr(y, m, d) {
  const mm = String(m+1).padStart(2,'0');
  const dd = String(d).padStart(2,'0');
  return `${y}-${mm}-${dd}`;
}

function idxFromMoodScore(score) {
  const n = Number(score) || 1;
  const bounded = Math.max(1, Math.min(10, Math.round(n)));
  return Math.max(0, Math.min(emotions.length - 1, bounded - 1));
}

const checkinStore = useCheckinStore();

async function fetchCheckins() {
  isLoading.value = true;
  loadError.value = "";
  try {
    let res = [];
    if (checkinStore?.getCheckins) res = await checkinStore.getCheckins(0, 500);
    else {
      const token = localStorage.getItem("token");
      const r = await axios.get("http://146.103.117.133:8001/api/checkins", { headers: { Authorization: token ? `Bearer ${token}` : "" }, params: { skip:0, limit:500 }});
      res = r.data;
    }
    if (!Array.isArray(res)) res = [];

    allCheckins.value = res;

    // clear map
    Object.keys(checkinMap).forEach(k => delete checkinMap[k]);

    // populate map and chart counts
    const freq = Array(emotions.length).fill(0);
    res.forEach(item => {
      const dateKey = (item.created_at && typeof item.created_at === "string") ? item.created_at.slice(0,10)
                      : (item.sleep_start && typeof item.sleep_start === "string") ? item.sleep_start.slice(0,10)
                      : (new Date()).toISOString().slice(0,10);
      const idx = idxFromMoodScore(item.mood_score);
      const row = { ...item, emotionIndex: idx, icon: emotions[idx].img };
      if (!checkinMap[dateKey]) checkinMap[dateKey] = [];
      checkinMap[dateKey].push(row);
      freq[idx] += 1;
    });

    chartData.counts = freq;
  } catch (err) {
    console.error("fetchCheckins", err);
    loadError.value = err?.message || "Ошибка загрузки";
    allCheckins.value = [];
    Object.keys(checkinMap).forEach(k => delete checkinMap[k]);
    chartData.counts = Array(emotions.length).fill(0);
  } finally {
    isLoading.value = false;
  }
}

// build month matrix
const monthMatrix = computed(() => {
  const year = visibleYear.value;
  const month = visibleMonth.value;
  const first = new Date(year, month, 1);
  const firstWeekday = (first.getDay() + 6) % 7; // 0=Mon..6=Sun
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const prevDays = firstWeekday;
  const totalCells = Math.ceil((prevDays + daysInMonth) / 7) * 7;
  const prevMonthLastDate = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i=0; i<totalCells; i++) {
    const idx = i - prevDays + 1;
    const inMonth = idx >= 1 && idx <= daysInMonth;
    const dayNumber = inMonth ? idx : (idx <= 0 ? prevMonthLastDate + idx : idx - daysInMonth);
    const dateStr = inMonth ? dateToStr(year, month, dayNumber) : null;
    const checkinsHere = dateStr && checkinMap[dateStr] ? [...checkinMap[dateStr]] : [];
    cells.push({ key: `${year}-${month}-${i}`, inMonth, dayNumber: inMonth ? dayNumber : null, dateStr, checkins: checkinsHere });
  }
  return cells;
});

function prevMonth() {
  if (visibleMonth.value === 0) { visibleMonth.value = 11; visibleYear.value -= 1; }
  else visibleMonth.value -= 1;
}
function nextMonth() {
  if (visibleMonth.value === 11) { visibleMonth.value = 0; visibleYear.value += 1; }
  else visibleMonth.value += 1;
}

function onCellClick(cell) {
  if (!cell || !cell.dateStr) return;
  const arr = checkinMap[cell.dateStr] || [];
  if (arr.length) {
    selectedCheckins.value = arr;
    showModal.value = true;
  } else {
    selectedCheckins.value = [];
    showModal.value = false;
  }
}

function closeModal() {
  showModal.value = false;
  selectedCheckins.value = [];
}

// freqCounts passed to the simple chart
const freqCounts = computed(() => chartData.counts);

onMounted(fetchCheckins);
</script>

<style scoped>
/* небольшой отступ, чтобы всё красиво */
.grid-cols-7 > div { cursor: pointer; }
</style>
