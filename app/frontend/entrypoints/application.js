import { createApp } from "vue";
import TaskApp from "../components/TaskApp.vue";
import "../styles/application.css";

document.addEventListener("DOMContentLoaded", () => {
  const mount = document.getElementById("task-app");
  if (mount) {
    createApp(TaskApp).mount(mount);
  }
});
