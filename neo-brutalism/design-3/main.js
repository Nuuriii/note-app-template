class NotesApp {
  constructor() {
    this.notes = JSON.parse(localStorage.getItem("notes")) || [];
    this.editingId = null;
    this.deleteId = null;
    this.init();
  }

  init() {
    this.bindEvents();
    this.renderNotes();
  }

  bindEvents() {
    document.getElementById("noteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });

    document.getElementById("cancelBtn").addEventListener("click", () => {
      this.cancelEdit();
    });
  }

  handleSubmit() {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) {
      this.showNotification("Judul dan isi note harus diisi!", "error");
      return;
    }

    if (this.editingId) {
      this.updateNote(this.editingId, title, content);
    } else {
      this.addNote(title, content);
    }

    this.clearForm();
    this.renderNotes();
  }

  addNote(title, content) {
    const note = {
      id: Date.now(),
      title,
      content,
      createdAt: new Date().toLocaleString("id-ID"),
    };

    this.notes.unshift(note);
    this.saveToLocalStorage();
    this.showNotification("Note berhasil ditambahkan! 🎉", "success");
  }

  updateNote(id, title, content) {
    const noteIndex = this.notes.findIndex((note) => note.id === id);
    if (noteIndex !== -1) {
      this.notes[noteIndex] = {
        ...this.notes[noteIndex],
        title,
        content,
        updatedAt: new Date().toLocaleString("id-ID"),
      };
      this.saveToLocalStorage();
      this.showNotification("Note berhasil diupdate! ✨", "success");
      this.cancelEdit();
    }
  }

  deleteNote(id) {
    this.notes = this.notes.filter((note) => note.id !== id);
    this.saveToLocalStorage();
    this.renderNotes();
    this.showNotification("Note berhasil dihapus! 🗑️", "success");
  }

  editNote(id) {
    const note = this.notes.find((note) => note.id === id);
    if (note) {
      document.getElementById("noteTitle").value = note.title;
      document.getElementById("noteContent").value = note.content;
      document.getElementById("submitBtn").textContent = "Update Note";
      document.getElementById("cancelBtn").style.display = "inline-block";
      this.editingId = id;

      // Scroll to form
      document.querySelector(".controls").scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }

  cancelEdit() {
    this.editingId = null;
    document.getElementById("submitBtn").textContent = "Tambah Note";
    document.getElementById("cancelBtn").style.display = "none";
    this.clearForm();
  }

  clearForm() {
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
  }

  renderNotes() {
    const notesGrid = document.getElementById("notesGrid");

    if (this.notes.length === 0) {
      notesGrid.innerHTML = `
                        <div class="empty-state">
                            <h3>🎯 Belum Ada Note</h3>
                            <p>Mulai buat note pertama kamu sekarang!</p>
                        </div>
                    `;
      return;
    }

    notesGrid.innerHTML = this.notes
      .map(
        (note) => `
                    <div class="note-card" style="animation-delay: ${
                      Math.random() * 0.3
                    }s">
                        <div class="note-title">${this.escapeHtml(
                          note.title
                        )}</div>
                        <div class="note-content">${this.escapeHtml(
                          note.content
                        ).replace(/\n/g, "<br>")}</div>
                        <div class="note-date">
                            📅 ${note.createdAt}
                            ${
                              note.updatedAt
                                ? `<br>🔄 Update: ${note.updatedAt}`
                                : ""
                            }
                        </div>
                        <div class="note-actions">
                            <button class="btn btn-edit" onclick="notesApp.editNote(${
                              note.id
                            })">
                                ✏️ Edit
                            </button>
                            <button class="btn btn-danger" onclick="notesApp.showDeleteModal(${
                              note.id
                            })">
                                🗑️ Hapus
                            </button>
                        </div>
                    </div>
                `
      )
      .join("");
  }

  showDeleteModal(id) {
    this.deleteId = id;
    document.getElementById("deleteModal").style.display = "block";
  }

  confirmDelete() {
    if (this.deleteId) {
      this.deleteNote(this.deleteId);
      this.deleteId = null;
    }
    this.closeDeleteModal();
  }

  closeDeleteModal() {
    document.getElementById("deleteModal").style.display = "none";
    this.deleteId = null;
  }

  saveToLocalStorage() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  showNotification(message, type = "success") {
    // Create notification element
    const notification = document.createElement("div");
    notification.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: ${type === "success" ? "#44ff44" : "#ff4444"};
                    color: #000;
                    padding: 15px 25px;
                    border: 4px solid #000;
                    font-family: 'Courier New', monospace;
                    font-weight: 700;
                    font-size: 1rem;
                    z-index: 10000;
                    box-shadow: 6px 6px 0px #333;
                    animation: slideInRight 0.3s ease-out;
                    max-width: 300px;
                    word-wrap: break-word;
                `;

    // Add slide in animation
    const style = document.createElement("style");
    style.textContent = `
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                `;
    document.head.appendChild(style);

    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => {
        notification.remove();
        style.remove();
      }, 300);
    }, 3000);
  }
}

// Global functions for modal
function closeDeleteModal() {
  notesApp.closeDeleteModal();
}

function confirmDelete() {
  notesApp.confirmDelete();
}

// Initialize app
const notesApp = new NotesApp();

// Close modal when clicking outside
document.getElementById("deleteModal").addEventListener("click", function (e) {
  if (e.target === this) {
    closeDeleteModal();
  }
});

// Handle escape key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeDeleteModal();
  }
});

// Add some fun interactions
document.addEventListener("DOMContentLoaded", function () {
  // Add shake animation to buttons on click
  document.addEventListener("click", function (e) {
    if (e.target.classList.contains("btn")) {
      e.target.style.animation = "shake 0.3s ease-in-out";
      setTimeout(() => {
        e.target.style.animation = "";
      }, 300);
    }
  });

  // Add shake keyframes
  const shakeStyle = document.createElement("style");
  shakeStyle.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-2px); }
                    75% { transform: translateX(2px); }
                }
            `;
  document.head.appendChild(shakeStyle);
});
