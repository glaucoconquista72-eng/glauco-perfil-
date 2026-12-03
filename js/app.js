"use strict";

const DB_NAME = "entrelinhas-db";
const STORE_NAME = "artigos";

const initialPosts = [
  {
    id: "seed-1",
    title: "O prazer de não fazer nada",
    category: "Cotidiano",
    excerpt: "Uma pausa também pode ser um jeito bonito de seguir em frente.",
    date: "2026-11-12",
    style: "c1"
  },
  {
    id: "seed-2",
    title: "Pequenos rituais, grandes mudanças",
    category: "Bem-estar",
    excerpt: "Como gestos simples podem transformar o ritmo dos nossos dias.",
    date: "2026-11-08",
    style: "c2"
  },
  {
    id: "seed-3",
    title: "Um caderno para começar de novo",
    category: "Ideias",
    excerpt: "Às vezes, uma página em branco é tudo o que a gente precisa.",
    date: "2026-11-02",
    style: "c3"
  },
  {
    id: "seed-4",
    title: "Aprender a olhar pela janela",
    category: "Cotidiano",
    excerpt: "O mundo de sempre pode parecer novo quando mudamos o olhar.",
    date: "2026-10-27",
    style: "c4"
  },
  {
    id: "seed-5",
    title: "Menos pressa, mais presença",
    category: "Ideias",
    excerpt: "Algumas reflexões sobre fazer as coisas no nosso próprio tempo.",
    date: "2026-10-19",
    style: "c5"
  },
  {
    id: "seed-6",
    title: "Uma playlist para dias nublados",
    category: "Bem-estar",
    excerpt: "Músicas que fazem companhia quando o céu resolve ficar cinza.",
    date: "2026-10-11",
    style: "c6"
  }
];

let db;
let selectedCategory = "todos";
let searchTerm = "";

const list = document.querySelector("#article-list");
const status = document.querySelector("#db-status");
const emptyState = document.querySelector("#empty-state");

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Este navegador não oferece IndexedDB."));
      return;
    }

    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => {
      reject(request.error || new Error("Falha ao abrir o banco de dados."));
    };
  });
}

function readPosts() {
  return new Promise((resolve, reject) => {
    const request = db
      .transaction(STORE_NAME, "readonly")
      .objectStore(STORE_NAME)
      .getAll();

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => {
      reject(request.error || new Error("Falha ao ler os artigos."));
    };
  });
}

function savePost(post) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(post);

    transaction.oncomplete = () => resolve();

    transaction.onerror = () => {
      reject(transaction.error || new Error("Falha ao salvar o artigo."));
    };

    transaction.onabort = () => {
      reject(transaction.error || new Error("O salvamento foi cancelado."));
    };
  });
}

function safeText(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long"
  }).format(new Date(`${value}T12:00:00`));
}

function renderPosts(posts) {
  const filtered = posts.filter((post) => {
    const categoryMatches =
      selectedCategory === "todos" ||
      post.category === selectedCategory;

    const searchableText = `
      ${post.title} ${post.excerpt} ${post.category}
    `.toLocaleLowerCase("pt-BR");

    return categoryMatches && searchableText.includes(searchTerm);
  });

  list.innerHTML = filtered
    .map(
      (post) => `
        <article class="card">
          <div
            class="cover ${post.style || "c1"}"
            role="img"
            aria-label="Ilustração decorativa do artigo"
          ></div>
          <div class="tag">${safeText(post.category)}</div>
          <h3>${safeText(post.title)}</h3>
          <p>${safeText(post.excerpt)}</p>
          <div class="meta">
            ${formatDate(post.date)} · Artigo do blog
          </div>
        </article>
      `
    )
    .join("");

  emptyState.classList.toggle("hidden", filtered.length > 0);
}

async function refreshPosts() {
  const posts = await readPosts();
  posts.sort((a, b) => b.date.localeCompare(a.date));
  renderPosts(posts);
}

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", async () => {
    selectedCategory = button.dataset.filter;

    document.querySelectorAll(".filter").forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    await refreshPosts();
  });
});

document.querySelector("#search").addEventListener("input", async (event) => {
  searchTerm = event.target.value.trim().toLocaleLowerCase("pt-BR");
  await refreshPosts();
});

document
  .querySelector("#article-form")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const message = document.querySelector("#editor-message");

    if (!form.reportValidity()) {
      return;
    }

    const title = form.elements.title.value.trim();
    const excerpt = form.elements.excerpt.value.trim();
    const category = form.elements.category.value;

    if (title.length < 4 || excerpt.length < 10) {
      message.textContent =
        "Use um título com pelo menos 4 caracteres e um resumo com pelo menos 10.";
      return;
    }

    try {
      await savePost({
        id: crypto.randomUUID(),
        title,
        excerpt,
        category,
        date: new Date().toISOString().slice(0, 10),
        style: "c6"
      });

      form.reset();
      message.textContent =
        "Artigo salvo no banco de dados deste navegador.";

      await refreshPosts();
    } catch (error) {
      message.textContent = `Não foi possível salvar: ${error.message}`;
    }
  });

document.querySelector("#signup").addEventListener("submit", (event) => {
  event.preventDefault();

  const input = document.querySelector("#email");
  const message = document.querySelector("#form-note");

  if (!input.checkValidity()) {
    input.reportValidity();
    message.textContent = "Digite um endereço de e-mail válido.";
    return;
  }

  message.textContent =
    "Obrigado! O formulário de demonstração foi enviado.";

  event.currentTarget.reset();
});

document.querySelector("#year").textContent = new Date().getFullYear();

async function initialize() {
  try {
    db = await openDatabase();
    const existingPosts = await readPosts();

    if (existingPosts.length === 0) {
      await Promise.all(initialPosts.map(savePost));
    }

    await refreshPosts();
    status.textContent =
      "Artigos armazenados no banco de dados local (IndexedDB).";
  } catch (error) {
    status.textContent =
      `Não foi possível iniciar o banco de dados: ${error.message}`;
    console.error(error);
  }
}

initialize();