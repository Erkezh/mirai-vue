<template>
  <div class="flex flex-col items-center gap-5 select-none">
    <img v-if="currentEmotion" :src="currentEmotion.img" :alt="currentEmotion.en" class="w-36 h-36" />
    <div v-if="currentEmotion" class="text-3xl font-medium text-[#F7C143]">{{ currentEmotion.ru }}</div>

    <input
      type="range"
      :min="0"
      :max="emotions.length - 1"
      v-model="internalIndex"
      class="w-80 h-8 rounded-full cursor-pointer"
      :style="sliderStyle"
    />
    <p class="text-center text-gray-500">Передвинь, чтобы выбрать настроение</p>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";

const props = defineProps({
  modelValue: { type: Number, default: 0 }
});

const emit = defineEmits(["update:modelValue"]);

const emotions = [
  { en: "very-bad", ru: "Очень плохо", img: new URL("@/assets/emotions/very-bad.svg", import.meta.url).toString() },
  { en: "meh", ru: "Никак", img: new URL("@/assets/emotions/meh.svg", import.meta.url).toString() },
  { en: "sad", ru: "Грустно", img: new URL("@/assets/emotions/sad.svg", import.meta.url).toString() },
  { en: "angry", ru: "Злюсь", img: new URL("@/assets/emotions/angry.svg", import.meta.url).toString() },
  { en: "anxious", ru: "Тревожно", img: new URL("@/assets/emotions/anxious.svg", import.meta.url).toString() },
  { en: "okay", ru: "Нормально", img: new URL("@/assets/emotions/okay.svg", import.meta.url).toString() },
  { en: "good", ru: "Хорошо", img: new URL("@/assets/emotions/good.svg", import.meta.url).toString() },
  { en: "confident", ru: "Уверенно", img: new URL("@/assets/emotions/confident.svg", import.meta.url).toString() },
  { en: "playful", ru: "Весело", img: new URL("@/assets/emotions/playful.svg", import.meta.url).toString() },
  { en: "amazing", ru: "Супер классно", img: new URL("@/assets/emotions/amazing.svg", import.meta.url).toString() }
];

const internalIndex = ref(props.modelValue ?? 0);

watch(internalIndex, (val) => emit("update:modelValue", Number(val)));
watch(() => props.modelValue, (val) => (internalIndex.value = Number(val)));

const currentEmotion = computed(() => emotions[internalIndex.value] || emotions[0]);

const sliderStyle = computed(() => {
  const percent = (internalIndex.value / (emotions.length - 1)) * 100;
  return { background: `linear-gradient(to right, #FFE899 ${percent}%, #ddd ${percent}%)` };
});
</script>

<style scoped>
input[type="range"] {
  -webkit-appearance: none;
  background: transparent;
}
input[type="range"]::-webkit-slider-runnable-track {
  height: 20px;
  border-radius: 10px;
}
input[type="range"]::-moz-range-track {
  height: 20px;
  border-radius: 10px;
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #F7C143;
  border: none;
  cursor: pointer;
  margin-top: -10px;
  transition: transform 0.2s;
}
input[type="range"]:active::-webkit-slider-thumb {
  transform: scale(1.2);
}
input[type="range"]::-moz-range-thumb {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #F7C143;
  border: none;
  cursor: pointer;
}
</style>
