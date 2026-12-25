import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  collection, addDoc, getDocs, deleteDoc,
  doc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = id => document.getElementById(id);
let lang = "ar";
let user = null;
let projects = [];

function tr(ar, en) {
  return lang === "ar" ? ar : en;
}

function show(id) {
  ["home", "auth", "dashboard"].forEach(s => {
    $(s).hidden = s !== id;
  });
  window.scrollTo(0, 0);
}

function translate() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-ar]").forEach(el => {
    el.textContent = el.dataset[lang];
  });
  $("lang").textContent = lang === "ar" ? "English" : "العربية";
  render();
}

$("lang").onclick = () => {
  lang = lang === "ar" ? "en" : "ar";
  translate();
};

$("start").onclick = () => show(user ? "dashboard" : "auth");
document.querySelector(".back").onclick = () => show("home");
document.querySelector(".brand").onclick = e => {
  e.preventDefault();
  show("home");
};

function errorMessage(e) {
  const messages = {
    "auth/email-already-in-use": tr("البريد مستخدم بالفعل", "Email already in use"),
    "auth/invalid-credential": tr("البريد أو كلمة المرور غير صحيحة", "Invalid credentials"),
    "auth/weak-password": tr("كلمة المرور ضعيفة", "Weak password"),
    "auth/operation-not-allowed": tr("فعّل Email/Password في Firebase", "Enable Email/Password in Firebase"),
    "permission-denied": tr("تحقق من قواعد Firestore", "Check Firestore rules")
  };
  return messages[e.code] || e.message;
}

async function authenticate(register) {
  $("error").textContent = "";
  const email = $("email").value.trim();
  const password = $("password").value;
  if (!$("authForm").reportValidity()) return;
  $("login").disabled = $("register").disabled = true;
  try {
    if (register) {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    $("authForm").reset();
  } catch (e) {
    $("error").textContent = errorMessage(e);
  } finally {
    $("login").disabled = $("register").disabled = false;
  }
}

$("authForm").onsubmit = e => {
  e.preventDefault();
  authenticate(false);
};
$("register").onclick = () => authenticate(true);
$("logout").onclick = async () => {
  try {
    await signOut(auth);
  } catch (e) {
    $("projectError").textContent = errorMessage(e);
  }
};

function projectCollection(uid) {
  return collection(db, "users", uid, "projects");
}

async function loadProjects() {
  if (!user) return;
  const uid = user.uid;
  try {
    const snapshot = await getDocs(projectCollection(uid));
    if (user?.uid !== uid) return;
    projects = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    render();
  } catch (e) {
    if (user?.uid === uid) $("projectError").textContent = errorMessage(e);
  }
}

onAuthStateChanged(auth, async current => {
  user = current;
  projects = [];
  $("projectError").textContent = "";
  if (user) {
    $("userEmail").textContent = user.email;
    show("dashboard");
    render();
    await loadProjects();
  } else {
    show("home");
    render();
  }
});

function render() {
  const area = $("projects");
  area.replaceChildren();
  if (!projects.length) {
    const p = document.createElement("p");
    p.textContent = tr("لا توجد مشاريع معروضة.", "No projects to display.");
    area.append(p);
  }
  projects.forEach(project => {
    const card = document.createElement("article");
    card.className = "card";
    const title = document.createElement("h3");
    title.textContent = project.name;
    const status = document.createElement("p");
    status.textContent = tr("مسودة — غير منشور", "Draft — not published");
    const del = document.createElement("button");
    del.textContent = tr("حذف", "Delete");
    del.onclick = async () => {
      if (!user || !confirm(tr("حذف المشروع؟", "Delete project?"))) return;
      del.disabled = true;
      const uid = user.uid;
      try {
        await deleteDoc(doc(db, "users", uid, "projects", project.id));
        await loadProjects();
      } catch (e) {
        $("projectError").textContent = errorMessage(e);
        del.disabled = false;
      }
    };
    card.append(title, status, del);
    area.append(card);
  });
}

$("projectForm").onsubmit = async e => {
  e.preventDefault();
  if (!user) return;
  const name = $("projectName").value.trim();
  if (!name) return;
  const submit = $("projectForm").querySelector("button");
  submit.disabled = true;
  $("projectError").textContent = "";
  const uid = user.uid;
  try {
    await addDoc(projectCollection(uid), {
      name, status: "draft", createdAt: serverTimestamp()
    });
    if (user?.uid === uid) {
      $("projectForm").reset();
      await loadProjects();
    }
  } catch (e) {
    $("projectError").textContent = errorMessage(e);
  } finally {
    submit.disabled = false;
  }
};

translate();
