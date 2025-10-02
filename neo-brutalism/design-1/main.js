// Global variables
let notes = [];
let editingNoteId = null;
const colors = ["color-1", "color-2", "color-3", "color-4", "color-5"];

// Initialize app
function init() {
  loadNotes();
  renderNotes();
}

// Load notes from localStorage
function loadNotes() {
  const storedNotes = localStorage.getItem("notes");
  if (storedNotes) {
    notes = JSON.parse(storedNotes);
  }
}

// Save notes to localStorage
function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notes));
}

// Render all notes
function renderNotes() {
  const container = document.getElementById("notesContainer");
  const emptyState = document.getElementById("emptyState");

  if (notes.length === 0) {
    container.style.display = "none";
    emptyState.style.display = "block";
    return;
  }

  container.style.display = "grid";
  emptyState.style.display = "none";
  container.innerHTML = "";

  notes.forEach((note, index) => {
    const noteCard = createNoteCard(note, index);
    container.appendChild(noteCard);
  });
}

// Create note card element
function createNoteCard(note, index) {
  const card = document.createElement("div");
  card.className = `note-card ${note.color}`;

  const title = document.createElement("h3");
  title.className = "note-title";
  title.textContent = note.title;

  const content = document.createElement("p");
  content.className = "note-content";
  content.textContent = note.content;

  const date = document.createElement("div");
  date.className = "note-date";
  date.textContent = formatDate(note.createdAt);

  const actions = document.createElement("div");
  actions.className = "note-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "btn-small";
  editBtn.textContent = "✏️ Edit";
  editBtn.onclick = () => editNote(note.id);

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "btn-small btn-delete";
  deleteBtn.textContent = "🗑️ Hapus";
  deleteBtn.onclick = () => deleteNote(note.id);

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  card.appendChild(title);
  card.appendChild(content);
  card.appendChild(date);
  card.appendChild(actions);

  return card;
}

// Format date
function formatDate(timestamp) {
  const date = new Date(timestamp);
  const options = {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return date.toLocaleDateString("id-ID", options);
}

// Open modal
function openModal() {
  editingNoteId = null;
  document.getElementById("modalTitle").textContent = "Buat Catatan Baru";
  document.getElementById("noteTitle").value = "";
  document.getElementById("noteContent").value = "";
  document.getElementById("modal").classList.add("active");
}

// Close modal
function closeModal() {
  document.getElementById("modal").classList.remove("active");
  editingNoteId = null;
}

// Edit note
function editNote(id) {
  const note = notes.find((n) => n.id === id);
  if (!note) return;

  editingNoteId = id;
  document.getElementById("modalTitle").textContent = "Edit Catatan";
  document.getElementById("noteTitle").value = note.title;
  document.getElementById("noteContent").value = note.content;
  document.getElementById("modal").classList.add("active");
}

// Delete note
function deleteNote(id) {
  if (confirm("Yakin mau hapus catatan ini?")) {
    notes = notes.filter((note) => note.id !== id);
    saveNotes();
    renderNotes();
  }
}

// Handle form submission
document.getElementById("noteForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const title = document.getElementById("noteTitle").value.trim();
  const content = document.getElementById("noteContent").value.trim();

  if (!title || !content) return;

  if (editingNoteId) {
    // Update existing note
    const noteIndex = notes.findIndex((n) => n.id === editingNoteId);
    if (noteIndex !== -1) {
      notes[noteIndex].title = title;
      notes[noteIndex].content = content;
    }
  } else {
    // Create new note
    const newNote = {
      id: Date.now(),
      title: title,
      content: content,
      color: colors[Math.floor(Math.random() * colors.length)],
      createdAt: Date.now(),
    };
    notes.unshift(newNote);
  }

  saveNotes();
  renderNotes();
  closeModal();
});

// Close modal when clicking outside
document.getElementById("modal").addEventListener("click", function (e) {
  if (e.target === this) {
    closeModal();
  }
});

// Initialize app when page loads
window.addEventListener("DOMContentLoaded", init);
