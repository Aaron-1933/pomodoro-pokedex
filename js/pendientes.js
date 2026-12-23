// ================= Pendientes (se guardan en el navegador) =================
const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
let todos = [];
try {
  todos = JSON.parse(localStorage.getItem("lofi-todos")) || [];
} catch {}
const save = () => {
  try {
    localStorage.setItem("lofi-todos", JSON.stringify(todos));
  } catch {}
};

function renderTodos() {
  list.innerHTML = "";
  todos.forEach((t, i) => {
    const li = document.createElement("li");
    li.textContent = t.text;
    li.classList.toggle("done", t.done);
    li.addEventListener("click", () => {
      t.done = !t.done;
      save();
      renderTodos();
    });
    const del = document.createElement("button");
    del.textContent = "×";
    del.setAttribute("aria-label", "Borrar");
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      todos.splice(i, 1);
      save();
      renderTodos();
    });
    li.appendChild(del);
    list.appendChild(li);
  });
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = "";
  save();
  renderTodos();
});
renderTodos();
