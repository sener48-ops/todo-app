// Supabase istemcisini oluştur (config.js içindeki bilgilerle)
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const itemCount = document.getElementById("item-count");
const clearBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter-btn");

let todos = [];
let filter = "all";

// --- Veritabanı işlemleri ---

async function loadTodos() {
  const { data, error } = await db
    .from("todos")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    showError("Görevler yüklenemedi: " + error.message);
    return;
  }
  todos = data;
  render();
}

async function addTodo(text) {
  const { error } = await db.from("todos").insert({ text });
  if (error) {
    showError("Görev eklenemedi: " + error.message);
    return;
  }
  await loadTodos();
}

async function toggle(id, completed) {
  const { error } = await db.from("todos").update({ completed }).eq("id", id);
  if (error) {
    showError("Görev güncellenemedi: " + error.message);
    return;
  }
  await loadTodos();
}

async function remove(id) {
  const { error } = await db.from("todos").delete().eq("id", id);
  if (error) {
    showError("Görev silinemedi: " + error.message);
    return;
  }
  await loadTodos();
}

async function clearCompleted() {
  const { error } = await db.from("todos").delete().eq("completed", true);
  if (error) {
    showError("Temizlenemedi: " + error.message);
    return;
  }
  await loadTodos();
}

// --- Arayüz ---

function showError(message) {
  list.innerHTML = "";
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = "⚠️ " + message;
  list.appendChild(li);
}

function render() {
  list.innerHTML = "";

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  if (filtered.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Görev yok";
    list.appendChild(li);
  }

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggle(todo.id, checkbox.checked));

    const span = document.createElement("span");
    span.className = "text";
    span.textContent = todo.text;

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.innerHTML = "&times;";
    del.title = "Sil";
    del.addEventListener("click", () => remove(todo.id));

    li.append(checkbox, span, del);
    list.appendChild(li);
  });

  const remaining = todos.filter((t) => !t.completed).length;
  itemCount.textContent = `${remaining} görev kaldı`;
}

// --- Olaylar ---

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = "";
  input.focus();
});

clearBtn.addEventListener("click", clearCompleted);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  });
});

// Başlangıçta görevleri yükle
loadTodos();
