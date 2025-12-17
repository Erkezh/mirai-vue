import { defineStore } from "pinia";

export const useMoodStore = defineStore("mood", {
  state: () => ({
    moods: [],        // записи настроений
    aiResponses: []   // ответы AI
  }),
  actions: {
    addMood(moodData, aiResponse) {
      this.moods.push(moodData);
      this.aiResponses.push(aiResponse);
    },
    clear() {
      this.moods = [];
      this.aiResponses = [];
    }
  }
});
