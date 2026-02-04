<template>
  <section class="app-shell">
    <header class="app-header">
      <div>
        <h1>シンプルタスク</h1>
        <p>Rails API + Vue 3 + Vite で作る小さなタスク管理</p>
      </div>
      <strong>{{ remaining }} / {{ tasks.length }}</strong>
    </header>

    <form class="task-form" @submit.prevent="createTask">
      <input v-model.trim="newTitle" placeholder="やることを入力" maxlength="80" />
      <button type="submit">追加</button>
    </form>

    <div class="task-list">
      <article
        v-for="task in tasks"
        :key="task.id"
        class="task-card"
        :class="{ completed: task.completed }"
      >
        <input type="checkbox" :checked="task.completed" @change="toggleTask(task)" />
        <span>{{ task.title }}</span>
        <button type="button" @click="removeTask(task)">削除</button>
      </article>
    </div>

    <footer class="task-footer">
      <span v-if="tasks.length === 0">まだタスクがありません。</span>
      <span v-else>完了済み: {{ completedCount }} 件</span>
    </footer>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";

const tasks = ref([]);
const newTitle = ref("");

const completedCount = computed(() => tasks.value.filter((task) => task.completed).length);
const remaining = computed(() => tasks.value.length - completedCount.value);

const csrfToken = () => document.querySelector("meta[name='csrf-token']")?.content;

const jsonHeaders = () => ({
  "Content-Type": "application/json",
  "X-CSRF-Token": csrfToken(),
});

const fetchTasks = async () => {
  const response = await fetch("/tasks.json");
  tasks.value = await response.json();
};

const createTask = async () => {
  if (!newTitle.value) return;

  const response = await fetch("/tasks.json", {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({ task: { title: newTitle.value, completed: false } }),
  });

  if (response.ok) {
    const task = await response.json();
    tasks.value = [task, ...tasks.value];
    newTitle.value = "";
  }
};

const toggleTask = async (task) => {
  const response = await fetch(`/tasks/${task.id}.json`, {
    method: "PATCH",
    headers: jsonHeaders(),
    body: JSON.stringify({ task: { completed: !task.completed } }),
  });

  if (response.ok) {
    const updated = await response.json();
    tasks.value = tasks.value.map((item) => (item.id === updated.id ? updated : item));
  }
};

const removeTask = async (task) => {
  const response = await fetch(`/tasks/${task.id}.json`, {
    method: "DELETE",
    headers: jsonHeaders(),
  });

  if (response.ok) {
    tasks.value = tasks.value.filter((item) => item.id !== task.id);
  }
};

onMounted(fetchTasks);
</script>
