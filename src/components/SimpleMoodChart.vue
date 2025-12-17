<template>
  <div class="space-y-3">
    <div v-for="(e, idx) in emotions" :key="e.en" class="flex items-center gap-3">
      <img :src="e.img" class="w-8 h-8 rounded-full" :alt="e.ru" />
      <div class="flex-1 bg-gray-100 rounded-full h-7 overflow-hidden relative">
        <div
          class="h-full rounded-full"
          :style="{
            width: percent(idx) + '%',
            background: colors[idx % colors.length]
          }"
        />
      </div>
      <div class="w-10 text-right text-sm text-gray-700">{{ counts[idx] || 0 }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  emotions: { type: Array, required: true }, // [{en,ru,img}]
  counts: { type: Array, default: () => [] } // same length as emotions
});

const colors = [
  "#F9A8D4", // pink
  "#FDBA74", // orange
  "#FDE047", // yellow
  "#6EE7B7", // mint
  "#93C5FD", // blue
  "#F0ABFC", // violet
  "#86EFAC", // green
  "#C4B5FD", // lavender
  "#FED7AA", // peach
  "#BFDBFE"  // soft blue
];


const maxVal = computed(() => Math.max(1, ...props.counts.map(n => Number(n || 0))));

function percent(i) {
  const v = Number(props.counts[i] || 0);
  return Math.round((v / maxVal.value) * 100);
}
</script>

<style scoped>
/* tiny polish */
img { box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
</style>
