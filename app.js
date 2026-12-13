import { firebaseConfig, OWNER_EMAIL, SCHEDULE } from "./config.js";

const $ = id => document.getElementById(id);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
const say = text => { $("status").textContent = text; $("status").hidden = !text; };

// Install button and offline support
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
let prompt;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); prompt = e; $("install").hidden = false; });
$("install").onclick = () => { prompt.prompt(); $("install").hidden = true; };

$("today").textContent = new Date().toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

// Schedule
function showDay(day) {
  $("classes").replaceChildren(...SCHEDULE[day].map(c => el("li", c)));
  [...$("days").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === day));
}
for (const day of Object.keys(SCHEDULE)) {
  const b = el("button", day);
  b.onclick = () => showDay(day);
  $("days").append(b);
}
const now = new Date().toLocaleDateString("en-US", { weekday: "short" });
showDay(SCHEDULE[now] ? now : "Mon");

// Shared announcements and tasks
async function start() {
  if (firebaseConfig.apiKey === "PASTE_HERE") return say("Not connected yet. Follow SETUP.md.");
  const base = "https://www.gstatic.com/firebasejs/10.12.0/";
  const { initializeApp } = await import(base + "firebase-app.js");
  const fs = await import(base + "firebase-firestore.js");
  const au = await import(base + "firebase-auth.js");
  const app = initializeApp(firebaseConfig);
  const db = fs.getFirestore(app), auth = au.getAuth(app);

  let done = {};
  try { done = JSON.parse(localStorage.getItem("done")) || {}; } catch {}
  let owner = false, news = [], tasks = [];

  function removeButton(name, id) {
    const b = el("button", "Delete");
    b.onclick = async () => {
      if (b.textContent === "Delete") { b.textContent = "Tap again"; return; }
      try { await fs.deleteDoc(fs.doc(db, name, id)); } catch { say("Couldn't delete."); }
    };
    return b;
  }
  function fill(list, items, empty, row) {
    $(list).replaceChildren(...(items.length ? items.map(row) : [el("li", empty)]));
  }
  function render() {
    fill("news", news, "No announcements yet.", d => {
      const li = el("li");
      li.append(el("span", d.data().text));
      if (owner) li.append(removeButton("news", d.id));
      return li;
    });
    fill("tasks", tasks, "No tasks yet.", d => {
      const li = el("li"), label = el("label"), box = el("input");
      box.type = "checkbox"; box.checked = !!done[d.id];
      box.onchange = () => { done[d.id] = box.checked; try { localStorage.setItem("done", JSON.stringify(done)); } catch {} };
      label.append(box, el("span", `${d.data().text} (due ${d.data().due})`));
      li.append(label);
      if (owner) li.append(removeButton("tasks", d.id));
      return li;
    });
  }

  const failed = () => say("Can't reach the posts. Check your internet.");
  const watch = (name, field, dir, set) =>
    fs.onSnapshot(fs.query(fs.collection(db, name), fs.orderBy(field, dir)), s => { set(s.docs); say(""); render(); }, failed);
  watch("news", "at", "desc", d => news = d);
  watch("tasks", "due", "asc", d => tasks = d);

  $("signin").hidden = false;
  $("signin").onclick = async () => {
    try {
      if (auth.currentUser) await au.signOut(auth);
      else await au.signInWithPopup(auth, new au.GoogleAuthProvider());
    } catch { say("Sign in didn't finish. Try again in your browser."); }
  };
  au.onAuthStateChanged(auth, user => {
    owner = user?.email === OWNER_EMAIL;
    $("post").hidden = $("add").hidden = !owner;
    $("signin").textContent = user ? "Sign out" : "Owner sign in";
    render();
  });

  const submit = (form, name, read) => $(form).addEventListener("submit", async e => {
    e.preventDefault();
    try { await fs.addDoc(fs.collection(db, name), read()); $(form).reset(); }
    catch { say("Couldn't save. Are you signed in as the owner?"); }
  });
  submit("post", "news", () => ({ text: $("msg").value, at: Date.now() }));
  submit("add", "tasks", () => ({ text: $("text").value, due: $("due").value }));
}
start().catch(() => say("Couldn't load. Check your internet."));
