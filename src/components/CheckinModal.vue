<template>
  <div
    class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4"
  >
    <div class="bg-white rounded-xl w-full max-w-2xl p-6 relative shadow-lg">
      <button class="absolute top-3 right-3 text-xl" @click="$emit('close')">
        ✖
      </button>

      <h3 class="text-lg font-semibold mb-4">
        Детали чек-инов
        <span class="text-sm text-gray-500">({{ checkins.length }})</span>
      </h3>
      

      <div v-if="!checkins.length" class="text-gray-500">
        Нет чек-инов для этого дня
      </div>

      <div v-else class="flex flex-col sm:flex-row gap-4">
        <!-- left: carousel area -->
        <div class="w-full sm:w-2/5 flex flex-col items-center">
          <div
            class="w-40 h-40 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden mb-3"
          >
            <img
              v-if="currentIcon"
              :src="currentIcon"
              class="w-40 h-40 object-cover"
              :alt="moodLabel"
            />
            <div v-else class="text-gray-400">—</div>
          </div>

          <div class="flex items-center gap-3">
            <button
              class="px-3 py-1 rounded bg-gray-100 disabled:opacity-40"
              @click="prev"
              :disabled="checkins.length <= 1"
              aria-label="previous"
            >
              ←
            </button>

            <div class="text-sm text-gray-600">
              {{ currentIndex + 1 }} / {{ checkins.length }}
            </div>

            <button
              class="px-3 py-1 rounded bg-gray-100 disabled:opacity-40"
              @click="next"
              :disabled="checkins.length <= 1"
              aria-label="next"
            >
              →
            </button>
          </div>
        </div>

        <!-- right: details -->
        <div class="flex-1">
          <div class="font-medium text-lg mb-1">{{ moodLabel }}</div>

          <div class="mb-3">
            <div class="font-semibold">Время записи</div>
            <div class="text-sm text-gray-600">{{ createdAt }}</div>
          </div>

          

            <!-- показываем исходную строку (если есть), затем интерпретации -->
            <div class="mb-3">
              <div class="font-semibold">Сон</div>
              <div class="text-sm text-gray-600">
                {{ convertedSleepStart || "—" }} —
                {{ convertedSleepEnd || "—" }}
              </div>
              <div class="text-xs text-gray-400 mt-2">
                Длительность: {{ sleepHours || "—" }}
              </div>
            </div>

          <div class="mb-3">
            <div class="font-semibold">Теги / самочувствие</div>
            <div class="flex gap-2 flex-wrap mt-2">
              <span
                v-for="t in flags"
                :key="t"
                class="px-3 py-1 bg-gray-100 rounded-full text-xs"
                >{{ t }}</span
              >
              <span v-if="!flags.length" class="text-xs text-gray-400">—</span>
            </div>
          </div>

          <div class="mb-3">
            <div class="font-semibold">Важное событие</div>
            <div v-if="current.significant_event" class="text-sm text-gray-600">
              {{ current.significant_event }}
            </div>
            <div v-else class="text-xs text-gray-400">—</div>
          </div>

          <div class="mb-3">
            <div class="font-semibold">Что помогло бы</div>
            <div v-if="current.what_would_help" class="text-sm text-gray-600">
              {{ current.what_would_help }}
            </div>
            <div v-else class="text-xs text-gray-400">—</div>
          </div>

          <div class="flex justify-end">
            <button
              class="px-4 py-2 rounded bg-gray-100"
              @click="$emit('close')"
            >
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useCheckinStore } from "@/stores/checkin";

const props = defineProps({
  checkins: { type: Array, default: () => [] },
});
const emits = defineEmits(["close"]);
const checkins = props.checkins;
const currentIndex = ref(0);
const aiLoading = ref(false);
const fetchedDetailCache = ref({});

watch(
  () => props.checkins,
  () => {
    currentIndex.value = 0;
  }
);

// current checkin with possible merged full detail
const current = computed(() => {
  const base = checkins[currentIndex.value] || {};
  if (base.id && fetchedDetailCache.value[base.id]) {
    return { ...base, ...fetchedDetailCache.value[base.id] };
  }
  return base;
});

// helper: mood icon & label
const emotionNames = [
  "very-bad",
  "meh",
  "sad",
  "angry",
  "anxious",
  "okay",
  "good",
  "confident",
  "playful",
  "amazing",
];
const moodMap = {
  "very-bad": "Очень плохо",
  meh: "Никак",
  sad: "Грустно",
  angry: "Злюсь",
  anxious: "Тревожно",
  okay: "Нормально",
  good: "Хорошо",
  confident: "Уверенно",
  playful: "Весело",
  amazing: "Супер классно",
};
function safeIndexFromScore(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return 0;
  const bounded = Math.max(1, Math.min(10, Math.round(n)));
  return Math.max(0, Math.min(9, bounded - 1));
}
const currentIcon = computed(() => {
  const c = current.value;
  if (c?.icon) return c.icon;
  const idx = safeIndexFromScore(c?.mood_score ?? 1);
  try {
    return new URL(
      `@/assets/emotions/${emotionNames[idx]}.svg`,
      import.meta.url
    ).href;
  } catch {
    return "";
  }
});
const moodLabel = computed(() => {
  const idx = safeIndexFromScore(current.value?.mood_score ?? 1);
  return moodMap[emotionNames[idx]] || String(current.value?.mood_score ?? "");
});

// createdAt (show as returned, no timezone reformatting)
const createdAt = computed(() => {
  const s = current.value?.created_at;
  if (!s) return "—";
  try {
    if (typeof s === "string" && s.includes("T")) {
      const d = s.slice(0, 10);
      const t = s.length >= 16 ? s.slice(11, 16) : "";
      return `${d} ${t}`.trim();
    }
    return String(s);
  } catch {
    return String(s);
  }
});

// SLEEP: multiple attempts
function pick(obj, keys) {
  if (!obj) return null;
  for (const k of keys) if (k in obj && obj[k]) return obj[k];
  return null;
}

// extract first found raw string (if backend keeps raw user input under various keys)
const rawCandidatesStart = [
  "sleep_start_raw",
  "sleep_start_input",
  "sleep_start_str",
  "sleep_start_text",
  "sleep_start",
];
const rawCandidatesEnd = [
  "sleep_end_raw",
  "sleep_end_input",
  "sleep_end_str",
  "sleep_end_text",
  "sleep_end",
];

const rawSleepStart = computed(
  () => pick(current.value, rawCandidatesStart) || null
);
const rawSleepEnd = computed(
  () => pick(current.value, rawCandidatesEnd) || null
);

// simple extractor HH:MM from string without Date math
function extractHHMM(value) {
  if (!value || typeof value !== "string") return null;
  // exact HH:MM anywhere
  const re = /(\d{2}:\d{2})/;
  const m = value.match(re);
  if (m) return m[1];
  // fallback: if ISO-like with T
  if (value.includes("T") && value.length >= 16) return value.slice(11, 16);
  return null;
}

// display values (primary: raw if present; fallback: extracted)
const sleepStartDisplay = computed(() => {
  const raw = rawSleepStart.value;
  if (raw) return extractHHMM(raw) || raw;
  // fallback to any known field
  return extractHHMM(current.value?.sleep_start) || null;
});
const sleepEndDisplay = computed(() => {
  const raw = rawSleepEnd.value;
  if (raw) return extractHHMM(raw) || raw;
  return extractHHMM(current.value?.sleep_end) || null;
});

// convertedLocal: if server value includes timezone (Z or +hh:mm) -> show new Date(...).toLocaleTimeString
// also if server value lacks zone, provide an option "if treated as UTC" show conversion
function convertToLocalIfPossible(value) {
  if (!value || typeof value !== "string") return null;
  try {
    // if contains explicit timezone
    if (value.includes("Z") || value.match(/[+\-]\d{2}:\d{2}$/)) {
      const dt = new Date(value);
      return dt.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    // if no timezone, try interpreting as UTC (append Z) and show result — helpful diagnostic
    const maybeUtc = new Date(value + "Z");
    if (!isNaN(maybeUtc.getTime())) {
      return maybeUtc.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return null;
  } catch {
    return null;
  }
}

const convertedSleepStart = computed(() => {
  // prefer conversion for actual stored fields (not raw)
  const s = current.value?.sleep_start;
  return extractHHMM(s) ? convertToLocalIfPossible(s) : null;
});
const convertedSleepEnd = computed(() => {
  const e = current.value?.sleep_end;
  return extractHHMM(e) ? convertToLocalIfPossible(e) : null;
});

// sleep note: warn when server value contains explicit zone or when conversion differs
const sleepNote = computed(() => {
  // if server provided raw fields with timezone -> warn
  const sRaw = current.value?.sleep_start || "";
  const eRaw = current.value?.sleep_end || "";
  if (
    (typeof sRaw === "string" &&
      (sRaw.includes("Z") || sRaw.match(/[+\-]\d{2}:\d{2}$/))) ||
    (typeof eRaw === "string" &&
      (eRaw.includes("Z") || eRaw.match(/[+\-]\d{2}:\d{2}$/)))
  ) {
    return "Внимание: время содержит часовую зону — показано локальное время (конвертировано).";
  }
  // if sleepStartDisplay and converted differ, show note
  if (
    sleepStartDisplay.value &&
    convertedSleepStart.value &&
    sleepStartDisplay.value !== convertedSleepStart.value
  ) {
    return "Сервер мог сохранить время в UTC/другой зоне — показаны оба варианта.";
  }
  return "";
});

// compute sleep duration from display (no Date)
const sleepHours = computed(() => {
  const s = sleepStartDisplay.value;
  const e = sleepEndDisplay.value;
  if (!s || !e) return "—";
  try {
    const [h1, m1] = s.split(":").map(Number);
    const [h2, m2] = e.split(":").map(Number);
    if ([h1, m1, h2, m2].some((x) => !Number.isFinite(x))) return "—";
    let mins1 = h1 * 60 + m1;
    let mins2 = h2 * 60 + m2;
    let diff = mins2 - mins1;
    if (diff < 0) diff += 24 * 60;
    return `${Math.round(diff / 60)} ч`;
  } catch {
    return "—";
  }
});

// flags
const flags = computed(() => {
  if (!current.value) return [];
  const list = [];
  if (current.value.has_fatigue) list.push("Усталость");
  if (current.value.has_pain) list.push("Боль");
  if (current.value.has_anxiety) list.push("Тревога");
  if (current.value.has_apatia) list.push("Апатия");
  if (current.value.has_razbitost) list.push("Разбитость");
  if (current.value.has_obychnoe) list.push("Обычное");
  if (current.value.has_rasslablennost) list.push("Расслабленность");
  if (current.value.has_energichnost) list.push("Энергичность");
  return list;
});

// AI response: search common keys, otherwise fetch detail by id
const aiResponseText = ref("");
const checkinStore = useCheckinStore();
function pickAiFromObject(obj) {
  if (!obj) return null;
  const keys = [
    "ai_response",
    "aiResponse",
    "analysis",
    "ai_reply",
    "aiAnswer",
    "ai_answer",
  ];
  for (const k of keys) if (k in obj && obj[k]) return obj[k];
  return null;
}

watch(
  current,
  async (nc) => {
    aiResponseText.value = "";
    if (!nc) return;
    // try current
    const local = pickAiFromObject(nc);
    if (local) {
      aiResponseText.value = local;
      return;
    }

    // try cached detailed
    if (nc.id && fetchedDetailCache.value[nc.id]) {
      const cached = fetchedDetailCache.value[nc.id];
      const fromCache = pickAiFromObject(cached);
      if (fromCache) {
        aiResponseText.value = fromCache;
        return;
      }
    }

    // if id present and store supports getCheckin, fetch once
    if (nc.id && typeof checkinStore.getCheckin === "function") {
      try {
        aiLoading.value = true;
        const det = await checkinStore.getCheckin(nc.id);
        if (det) {
          fetchedDetailCache.value[nc.id] = det;
          const found = pickAiFromObject(det);
          if (found) aiResponseText.value = found;
        }
      } catch (err) {
        console.warn("Ошибка получения детального чек-ина:", err);
      } finally {
        aiLoading.value = false;
      }
    }
  },
  { immediate: true }
);

function prev() {
  if (checkins.length <= 1) return;
  currentIndex.value =
    (currentIndex.value - 1 + checkins.length) % checkins.length;
}
function next() {
  if (checkins.length <= 1) return;
  currentIndex.value = (currentIndex.value + 1) % checkins.length;
}
</script>

<style scoped>
/* minimal */
</style>
