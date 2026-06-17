// Supabase istemcisini oluştur (config.js içindeki bilgilerle)
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- Arayüz elemanları ---
const authView = document.getElementById("auth-view");
const appView = document.getElementById("app-view");
const authForm = document.getElementById("auth-form");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authSubmit = document.getElementById("auth-submit");
const authTitle = document.getElementById("auth-title");
const authMessage = document.getElementById("auth-message");
const authSwitchText = document.getElementById("auth-switch-text");
const authSwitchBtn = document.getElementById("auth-switch-btn");
const userEmail = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const itemCount = document.getElementById("item-count");
const clearBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter-btn");

let todos = [];
let filter = "all";
let mode = "login"; // "login" veya "signup"

// ============ GİRİŞ / KAYIT ============

function setMode(newMode) {
  mode = newMode;
  authMessage.textContent = "";
  if (mode === "login") {
    authTitle.textContent = "Giriş Yap";
    authSubmit.textContent = "Giriş Yap";
    authSwitchText.textContent = "Hesabın yok mu?";
    authSwitchBtn.textContent = "Kayıt ol";
  } else {
    authTitle.textContent = "Kayıt Ol";
    authSubmit.textContent = "Kayıt Ol";
    authSwitchText.textContent = "Zaten hesabın var mı?";
    authSwitchBtn.textContent = "Giriş yap";
  }
}

authSwitchBtn.addEventListener("click", () => {
  setMode(mode === "login" ? "signup" : "login");
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const password = authPassword.value;
  authMessage.textContent = "";
  authMessage.className = "auth-message";
  authSubmit.disabled = true;

  let error;
  if (mode === "signup") {
    const res = await db.auth.signUp({ email, password });
    error = res.error;
  } else {
    const res = await db.auth.signInWithPassword({ email, password });
    error = res.error;
  }

  authSubmit.disabled = false;

  if (error) {
    authMessage.textContent = "⚠️ " + cevirHata(error.message);
    authMessage.classList.add("error");
  }
  // Başarılıysa onAuthStateChange tetiklenip uygulamayı açacak.
});

logoutBtn.addEventListener("click", async () => {
  await db.auth.signOut();
});

// Türkçe hata mesajları
function cevirHata(msg) {
  if (msg.includes("Invalid login credentials")) return "E-posta veya şifre hatalı.";
  if (msg.includes("User already registered")) return "Bu e-posta zaten kayıtlı. Giriş yapmayı dene.";
  if (msg.includes("Password should be")) return "Şifre en az 6 karakter olmalı.";
  if (msg.includes("Unable to validate email")) return "Geçerli bir e-posta gir.";
  return msg;
}

// Giriş durumu değiştikçe doğru ekranı göster
db.auth.onAuthStateChange((_event, session) => {
  if (session) {
    authView.classList.add("hidden");
    appView.classList.remove("hidden");
    userEmail.textContent = session.user.email;
    authForm.reset();
    loadTodos();
  } else {
    appView.classList.add("hidden");
    authView.classList.remove("hidden");
    todos = [];
  }
});

// ============ GÖREV İŞLEMLERİ (Supabase) ============
// Not: user_id veritabanında otomatik dolar; RLS sayesinde herkes
// yalnızca kendi görevlerini görür/değiştirir.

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
  if (error) return showError("Görev eklenemedi: " + error.message);
  await loadTodos();
}

async function toggle(id, completed) {
  const { error } = await db.from("todos").update({ completed }).eq("id", id);
  if (error) return showError("Görev güncellenemedi: " + error.message);
  await loadTodos();
}

async function remove(id) {
  const { error } = await db.from("todos").delete().eq("id", id);
  if (error) return showError("Görev silinemedi: " + error.message);
  await loadTodos();
}

async function clearCompleted() {
  const { error } = await db.from("todos").delete().eq("completed", true);
  if (error) return showError("Temizlenemedi: " + error.message);
  await loadTodos();
}

// ============ ARAYÜZ ============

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

// ============ OLAYLAR ============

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

// Başlangıç
setMode("login");
