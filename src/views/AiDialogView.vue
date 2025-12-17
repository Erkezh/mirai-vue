<template>
  <div class="flex h-screen bg-white">
    <!-- Sidebar (пишется отдельно) -->
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <!-- Main column -->
    <div class="flex-1 flex flex-col lg:ml-64">
      <!-- FIXED HEADER -->
      <header
        class="h-14 flex items-center px-4 border-b bg-white fixed top-0 left-0 right-0 lg:left-64 z-2"
      >
        <button class="lg:hidden p-2 mr-3" @click="sidebarOpen = true">
          <img src="@/assets/icons/burger.svg" class="w-6 h-6" />
        </button>
        <h1 class="text-lg font-thin">Диалог с AI</h1>
      </header>

      <!-- Main area (messages + spacer) -->
      <main class="flex-1 flex justify-center bg-gray-50 pt-14">
        <div class="w-full max-w-3xl flex flex-col h-full">
          <!-- Messages (scrollable). Убираем перекрытие: pt на main, здесь pb для инпута -->
          <div
            ref="messagesContainer"
            class="flex-1 overflow-y-auto px-4 py-6 space-y-4 pb-32"
            aria-live="polite"
          >
            <div
              v-for="(msg, i) in chatStore.messages"
              :key="i"
              class="w-full flex"
              :class="msg.role === 'user' ? 'justify-end' : 'justify-start'"
            >
              <div
                :class="[
                  'px-4 py-2 rounded-xl max-w-[75%] break-words prose prose-sm',
                  msg.role === 'user'
                    ? 'bg-black text-white prose-invert'
                    : 'bg-gray-200 text-black'
                ]"
                v-html="renderMarkdown(msg.text)"
              ></div>
            </div>

            <div ref="bottomAnchor"></div>
          </div>
        </div>
      </main>
    </div>

    <!-- FIXED INPUT (с учётом sidebar: lg:left-64) -->
    <div class="fixed bottom-0 left-0 right-0 lg:left-64 z-40 pointer-events-none">
      <div class="w-full max-w-3xl mx-auto px-4 pb-4 pointer-events-auto">
        <div class="bg-white border-t border-gray-200 rounded-full px-4 py-3 shadow-sm flex gap-3 items-center">
          <input
            v-model="text"
            @keydown.enter.prevent="send"
            placeholder="Напиши что-нибудь..."
            class="flex-1 outline-none text-sm"
          />
          <button
            @click="send"
            class="bg-black text-white px-4 py-2 rounded-full hover:bg-gray-800"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";
import Sidebar from "@/components/Sidebar.vue";
import { useChatStore } from "@/stores/chat";
import { marked } from "marked";
import DOMPurify from "dompurify";

const sidebarOpen = ref(false);
const text = ref("");
const bottomAnchor = ref(null);
const messagesContainer = ref(null);

const chatStore = useChatStore();

// markdown render
function renderMarkdown(t) {
  if (!t) return "";
  return DOMPurify.sanitize(marked.parse(t));
}

async function scrollDown(smooth = false) {
  await nextTick();
  try {
    if (bottomAnchor.value && bottomAnchor.value.scrollIntoView) {
      bottomAnchor.value.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "end" });
      return;
    }
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  } catch (e) {}
}

onMounted(async () => {
  // Инициализация store: пробуем получить историю с бэка, иначе локал
  await chatStore.init();
  // маленькая задержка, чтобы DOM отрендерился
  setTimeout(() => scrollDown(false), 30);
});

const send = async () => {
  const message = (text.value || "").trim();
  if (!message) return;

  text.value = "";

  try {
    await chatStore.sendMessage(message);
  } catch (err) {
    // уже обработано в store (там добавляется сообщение об ошибке)
    console.error("Ошибка отправки:", err);
  }

  await scrollDown(true);
};
</script>


<style scoped>
/* Плавный скролл на мобильных устройствах */
.flex-1.overflow-y-auto {
  -webkit-overflow-scrolling: touch;
}

/* Небольшая защита: контент не будет под хедером/инпутом */
html, body, #app {
  height: 100%;
}
</style>
