class NotesApp {
  constructor() {
    this.notes = this.loadNotes();
    this.currentEditId = null;
    this.initEventListeners();
    this.renderNotes();
  }

  initEventListeners() {
    // Add note form
    document.getElementById("noteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.addNote();
    });

    // Edit note form
    document.getElementById("editForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.updateNote();
    });

    // Modal controls
    document.getElementById("closeModal").addEventListener("click", () => {
      this.closeModal();
    });

    document.getElementById("cancelEdit").addEventListener("click", () => {
      this.closeModal();
    });

    // Close modal when clicking outside
    document.getElementById("editModal").addEventListener("click", (e) => {
      if (e.target.id === "editModal") {
        this.closeModal();
      }
    });

    // Escape key to close modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeModal();
      }
    });
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  addNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) return;

    const note = {
      id: this.generateId(),
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.notes.unshift(note);
    this.saveNotes();
    this.renderNotes();
    this.clearForm();
    this.showNotification("Note added successfully!");
  }

  editNote(id) {
    const note = this.notes.find((n) => n.id === id);
    if (!note) return;

    this.currentEditId = id;
    document.getElementById("editTitle").value = note.title;
    document.getElementById("editContent").value = note.content;
    document.getElementById("editModal").classList.add("active");
    document.body.style.overflow = "hidden";
  }

  updateNote() {
    const title = document.getElementById("editTitle").value.trim();
    const content = document.getElementById("editContent").value.trim();

    if (!title || !content || !this.currentEditId) return;

    const noteIndex = this.notes.findIndex((n) => n.id === this.currentEditId);
    if (noteIndex === -1) return;

    this.notes[noteIndex] = {
      ...this.notes[noteIndex],
      title,
      content,
      updatedAt: new Date().toISOString(),
    };

    this.saveNotes();
    this.renderNotes();
    this.closeModal();
    this.showNotification("Note updated successfully!");
  }

  deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) return;

    this.notes = this.notes.filter((n) => n.id !== id);
    this.saveNotes();
    this.renderNotes();
    this.showNotification("Note deleted successfully!");
  }

  closeModal() {
    document.getElementById("editModal").classList.remove("active");
    document.body.style.overflow = "auto";
    this.currentEditId = null;
  }

  clearForm() {
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return date.toLocaleDateString("en-US", options);
  }

  truncateContent(content, maxLength = 150) {
    if (content.length <= maxLength) return content;
    return content.substr(0, maxLength) + "...";
  }

  renderNotes() {
    const grid = document.getElementById("notesGrid");

    if (this.notes.length === 0) {
      grid.innerHTML = `
                        <div class="empty-state">
                            <h3>No Notes Yet</h3>
                            <p>Start by creating your first note above!</p>
                        </div>
                    `;
      return;
    }

    grid.innerHTML = this.notes
      .map(
        (note) => `
                    <article class="note-card">
                        <h3 class="note-title">${this.escapeHtml(
                          note.title
                        )}</h3>
                        <div class="note-date">
                            Created: ${this.formatDate(note.createdAt)}
                            ${
                              note.updatedAt !== note.createdAt
                                ? `<br>Updated: ${this.formatDate(
                                    note.updatedAt
                                  )}`
                                : ""
                            }
                        </div>
                        <p class="note-content">${this.escapeHtml(
                          this.truncateContent(note.content)
                        )}</p>
                        <div class="note-actions">
                            <button class="btn btn-secondary btn-small" onclick="app.editNote('${
                              note.id
                            }')">
                                Edit
                            </button>
                            <button class="btn btn-danger btn-small" onclick="app.deleteNote('${
                              note.id
                            }')">
                                Delete
                            </button>
                        </div>
                    </article>
                `
      )
      .join("");
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  showNotification(message) {
    // Create a simple notification
    const notification = document.createElement("div");
    notification.style.cssText = `
                    position: fixed;
                    top: 2rem;
                    right: 2rem;
                    background: var(--primary-orange);
                    color: white;
                    padding: 1rem 2rem;
                    border: 3px solid var(--border-dark);
                    box-shadow: var(--shadow-brutal);
                    font-weight: bold;
                    text-transform: uppercase;
                    z-index: 1001;
                    animation: slideIn 0.3s ease;
                `;
    notification.textContent = message;
    document.body.appendChild(notification);

    // Add CSS animation
    const style = document.createElement("style");
    style.textContent = `
                    @keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                `;
    document.head.appendChild(style);

    setTimeout(() => {
      notification.remove();
      style.remove();
    }, 3000);
  }

  loadNotes() {
    try {
      const notes = localStorage.getItem("neoNotes");
      return notes ? JSON.parse(notes) : [];
    } catch (error) {
      console.error("Error loading notes:", error);
      return [];
    }
  }

  saveNotes() {
    try {
      localStorage.setItem("neoNotes", JSON.stringify(this.notes));
    } catch (error) {
      console.error("Error saving notes:", error);
      alert("Failed to save notes. Please try again.");
    }
  }
}

// Initialize the app
const app = new NotesApp();

// Add some visual polish with scroll effects
window.addEventListener("scroll", () => {
  const cards = document.querySelectorAll(".note-card");
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

    if (isVisible) {
      card.style.animationDelay = Math.random() * 0.3 + "s";
    }
  });
});
