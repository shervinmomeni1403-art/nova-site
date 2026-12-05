
import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  limit,
  updateDoc
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js";

import { firebaseConfig } from "./firebase-config.js";

// Firebase initialization
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

const $ = id => document.getElementById(id);

// Owner UID
const ADMIN_UID = "kZDC7ScZYsavrkykCn59Vs5AWMi1";

let user = null;
let products = [];
let stopChat = null;
let editId = null;

// Helpers
const admin = u => !!u && u.uid === ADMIN_UID;

const esc = s => String(s ?? "").replace(
  /[&<>"']/g,
  c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]
);

function msg(id, s) {
  const el = $(id);
  if (el) el.textContent = s;
}

function toast(s) {
  const el = $("toast");
  if (!el) return;

  el.textContent = s;
  el.style.display = "block";

  setTimeout(() => {
    el.style.display = "none";
  }, 2300);
}

function friendly(e) {
  return ({
    "auth/email-already-in-use": "این ایمیل قبلاً ثبت شده.",
    "auth/invalid-email": "ایمیل معتبر نیست.",
    "auth/weak-password": "رمز عبور ضعیف است.",
    "auth/invalid-credential": "ایمیل یا رمز اشتباه است.",
    "auth/too-many-requests": "تلاش‌های زیاد؛ بعداً دوباره امتحان کنید.",
    "permission-denied": "دسترسی مجاز نیست. قوانین Firebase را بررسی کنید."
  })[e.code] || e.message || "خطای نامشخص";
}

// Product display
function draw() {
  $("count").textContent = products.length + " محصول";

  $("productGrid").innerHTML = products.length
    ? products.map(p => `
      <article class="product">
        <div class="photo">
          ${p.image
            ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`
            : '<div class="placeholder">✦</div>'}
        </div>
        <div class="pbody">
          <div class="model">${esc(p.model || "")}</div>
          <h3>${esc(p.name)}</h3>
          <div class="desc">${esc(p.desc || "")}</div>
          <div class="price">
            ${esc(p.price || "تماس بگیرید")}
            <small>تومان</small>
          </div>
        </div>
      </article>
    `).join("")
    : '<div class="empty">هنوز محصولی اضافه نشده است.</div>';

  drawAdmin();
}

// Admin product list
function drawAdmin() {
  const list = $("adminList");

  if (!list) return;

  list.innerHTML = products.map(p => `
    <div class="admin-item">
      <span>${esc(p.name)} — ${esc(p.price)}</span>
      <div class="admin-actions">
        <button class="btn small secondary" data-edit="${esc(p.id)}">
          ویرایش
        </button>
        <button class="btn small" data-del="${esc(p.id)}">
          حذف
        </button>
      </div>
    </div>
  `).join("");

  list.querySelectorAll("[data-edit]").forEach(b => {
    b.onclick = () => edit(b.dataset.edit);
  });

  list.querySelectorAll("[data-del]").forEach(b => {
    b.onclick = () => remove(b.dataset.del);
  });
}

// Load products
onSnapshot(
  query(collection(db, "products"), orderBy("createdAt", "desc")),
  snapshot => {
    products = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    draw();
  },
  error => {
    console.error(error);
    toast("خطای دریافت محصولات؛ تنظیمات Firebase را بررسی کنید.");
  }
);

// Authentication
onAuthStateChanged(auth, u => {
  user = u;

  $("authState").textContent = u ? u.email : "مهمان";

  $("signupBtn").hidden = !!u;
  $("signinBtn").hidden = !!u;
  $("signoutBtn").hidden = !u;
  $("chatBox").hidden = !u;
  $("adminPanel").hidden = !(u && admin(u));

  if (stopChat) {
    stopChat();
    stopChat = null;
  }

  if (!u) return;

  stopChat = onSnapshot(
    query(
      collection(db, "messages"),
      orderBy("createdAt", "asc"),
      limit(100)
    ),
    snapshot => {
      const box = $("messages");
      box.innerHTML = "";

      snapshot.forEach(d => {
        const m = d.data();
        const el = document.createElement("div");

        el.style.cssText =
          "padding:9px 12px;border-radius:12px;background:" +
          (m.uid === u.uid ? "#28304a" : "#172033");

        const name = document.createElement("b");
        name.textContent = m.email || "کاربر";

        const text = document.createElement("div");
        text.textContent = m.text || "";

        el.append(name, text);
        box.append(el);
      });

      box.scrollTop = box.scrollHeight;
    },
    error => {
      console.error(error);
      msg("authMessage", "خطا در دریافت پیام‌ها.");
    }
  );
});

// Sign up
$("signupBtn").onclick = async () => {
  try {
    await createUserWithEmailAndPassword(
      auth,
      $("authEmail").value.trim(),
      $("authPassword").value
    );

    msg("authMessage", "حساب ساخته شد.");
  } catch (e) {
    msg("authMessage", friendly(e));
  }
};

// Sign in
$("signinBtn").onclick = async () => {
  try {
    await signInWithEmailAndPassword(
      auth,
      $("authEmail").value.trim(),
      $("authPassword").value
    );

    msg("authMessage", "ورود موفق بود.");
  } catch (e) {
    msg("authMessage", friendly(e));
  }
};

// Sign out
$("signoutBtn").onclick = () => signOut(auth);

// Chat
async function send() {
  const text = $("chatMessage").value.trim();

  if (!user || !text) return;

  try {
    await addDoc(collection(db, "messages"), {
      uid: user.uid,
      email: user.email || "کاربر",
      text,
      createdAt: serverTimestamp()
    });

    $("chatMessage").value = "";
  } catch (e) {
    msg("authMessage", friendly(e));
  }
}

$("sendBtn").onclick = send;

$("chatMessage").onkeydown = e => {
  if (e.key === "Enter") send();
};

// Admin login
$("adminSignin").onclick = async () => {
  try {
    await signInWithEmailAndPassword(
      auth,
      $("adminEmail").value.trim(),
      $("adminPassword").value
    );

    if (!admin(auth.currentUser)) {
      await signOut(auth);
      throw new Error("این حساب مدیر مجاز نیست.");
    }

    msg("adminMessage", "ورود موفق بود.");
  } catch (e) {
    msg("adminMessage", friendly(e));
  }
};

$("adminSignout").onclick = () => signOut(auth);

// Add product
$("addProductBtn").onclick = () => {
  if (!admin(user)) return;

  editId = null;

  $("productForm").hidden = false;

  ["pname", "pprice", "pmodel", "pdesc"].forEach(id => {
    $(id).value = "";
  });

  $("pimage").value = "";
};

$("cancelProductBtn").onclick = () => {
  $("productForm").hidden = true;
};

// Save product
$("saveProductBtn").onclick = async () => {
  if (!admin(user)) {
    return msg("adminMessage", "دسترسی مدیر لازم است.");
  }

  const name = $("pname").value.trim();

  if (!name) return toast("نام کالا را وارد کنید");

  try {
    let image = editId
      ? products.find(p => p.id === editId)?.image || ""
      : "";

    const file = $("pimage").files[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        throw new Error("فقط فایل تصویر مجاز است.");
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error("عکس باید کمتر از ۵ مگابایت باشد.");
      }

      const imageRef = ref(
        storage,
        `products/${user.uid}/${crypto.randomUUID()}`
      );

      await uploadBytes(imageRef, file, {
        contentType: file.type
      });

      image = await getDownloadURL(imageRef);
    }

    const data = {
      name,
      price: $("pprice").value.trim(),
      model: $("pmodel").value.trim(),
      desc: $("pdesc").value.trim(),
      image,
      createdAt: serverTimestamp()
    };

    if (editId) {
      await updateDoc(doc(db, "products", editId), data);
    } else {
      await addDoc(collection(db, "products"), data);
    }

    $("productForm").hidden = true;
    toast("محصول ذخیره شد");

  } catch (e) {
    console.error(e);
    msg("adminMessage", friendly(e));
  }
};

// Edit product
function edit(id) {
  if (!admin(user)) return;

  const p = products.find(x => x.id === id);

  if (!p) return;

  editId = id;

  $("pname").value = p.name || "";
  $("pprice").value = p.price || "";
  $("pmodel").value = p.model || "";
  $("pdesc").value = p.desc || "";
  $("pimage").value = "";

  $("productForm").hidden = false;
}

// Delete product
async function remove(id) {
  if (!admin(user)) return;

  if (!confirm("این محصول حذف شود؟")) return;

  try {
    await deleteDoc(doc(db, "products", id));
    toast("حذف شد");
  } catch (e) {
    msg("adminMessage", friendly(e));
  }
}
