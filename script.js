(() => {
  const STORAGE_KEY = "acquisition_index_subjects_v1";

  const compiledDateEl = document.getElementById("compiled-date");
  const form = document.getElementById("target-form");
  const listEl = document.getElementById("targets-list");
  const totalCountEl = document.getElementById("total-count");
  const clearAllBtn = document.getElementById("clear-all");
  const template = document.getElementById("target-template");

  if (!form || !listEl || !template) return;

  // Display a "compiled" timestamp to make the page feel like a captured document
  const now = new Date();
  if (compiledDateEl) {
    compiledDateEl.textContent = now
      .toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
      .replace(",", " ·");
  }

  function generateId() {
    const random = Math.floor(Math.random() * 9999)
      .toString()
      .padStart(4, "0");
    const segments = [
      now.getFullYear().toString().slice(-2),
      (now.getMonth() + 1).toString().padStart(2, "0"),
      random,
    ];
    return `HX-${segments.join("-")}`;
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveToStorage(subjects) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch {
      // ignore
    }
  }

  function createCard(subject) {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector(".target-card");
    if (!card) return document.createDocumentFragment();

    card.dataset.id = subject.id;

    const nameEl = clone.querySelector(".target-name");
    const aliasEl = clone.querySelector(".target-alias");
    const lastSeenEl = clone.querySelector(".target-lastSeen");
    const idEl = clone.querySelector(".target-id");
    const notesEl = clone.querySelector(".target-notes");
    const statusPill = clone.querySelector(".target-status-pill");
    const photoWrapper = clone.querySelector(".target-photo");
    const photoCaption = clone.querySelector(".photo-caption");

    if (nameEl) nameEl.textContent = subject.name || "UNKNOWN";
    if (aliasEl) {
      aliasEl.textContent = subject.alias ? `“${subject.alias}”` : "";
      aliasEl.style.display = subject.alias ? "block" : "none";
    }
    if (lastSeenEl) {
      lastSeenEl.textContent = subject.lastSeen || "Unverified";
    }
    if (idEl) idEl.textContent = subject.id;
    if (notesEl) {
      notesEl.textContent =
        subject.notes || "No behavioural notes recorded at time of capture.";
    }
    if (statusPill) {
      statusPill.textContent = subject.status || "Active";
      const statusClass = `status-${subject.status || "Active"}`;
      statusPill.classList.add(statusClass);
    }

    if (photoWrapper && subject.photoUrl) {
      photoWrapper.classList.remove("target-photo--placeholder");
      photoWrapper.innerHTML = "";
      const img = document.createElement("img");
      img.src = subject.photoUrl;
      img.alt = `${subject.name || "Subject"} photograph`;
      photoWrapper.appendChild(img);
      if (photoCaption) {
        photoCaption.textContent = "Verified";
      }
    }

    return clone;
  }

  function renderList(subjects) {
    listEl.innerHTML = "";
    subjects.forEach((subject) => {
      const card = createCard(subject);
      listEl.appendChild(card);
    });
    if (totalCountEl) {
      totalCountEl.textContent = subjects.length.toString();
    }
  }

  let subjects = loadFromStorage();
  renderList(subjects);

  form.addEventListener("submit", (evt) => {
    evt.preventDefault();

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    if (!name) return;

    const alias = String(formData.get("alias") || "").trim();
    const lastSeen = String(formData.get("lastSeen") || "").trim();
    const notes = String(formData.get("notes") || "").trim();
    const status = String(formData.get("status") || "Active");
    const photoUrl = String(formData.get("photoUrl") || "").trim();

    const subject = {
      id: generateId(),
      name,
      alias,
      lastSeen,
      notes,
      status,
      photoUrl,
      createdAt: new Date().toISOString(),
    };

    subjects = [subject, ...subjects];
    saveToStorage(subjects);
    renderList(subjects);

    form.reset();
  });

  clearAllBtn?.addEventListener("click", () => {
    const ok = window.confirm(
      "This will wipe the entire subject index from this browser.\n\nProceed?"
    );
    if (!ok) return;
    subjects = [];
    saveToStorage(subjects);
    renderList(subjects);
  });
})();


