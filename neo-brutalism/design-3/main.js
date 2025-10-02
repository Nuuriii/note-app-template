class NeoNotesApp {
  constructor() {
    this.notes = this.loadNotes();
    this.currentNoteId = null;
    this.filteredNotes = [...this.notes];
    this.initializeElements();
    this.attachEventListeners();
    this.renderNotes();
    this.updateStats();
  }

  initializeElements() {
    this.notesGrid = document.getElementById("notesGrid");
    this.modal = document.getElementById("noteModal");
    this.noteForm = document.getElementById("noteForm");
    this.addBtn = document.getElementById("addNoteBtn");
    this.closeBtn = document.getElementById("closeModal");
    this.cancelBtn = document.getElementById("cancelBtn");
    this.searchInput = document.getElementById("searchInput");
    this.modalTitle = document.getElementById("modalTitle");
    this.emptyState = document.getElementById("emptyState");
  }

  attachEventListeners() {
    this.addBtn.addEventListener("click", () => this.openModal());
    this.closeBtn.addEventListener("click", () => this.closeModal());
    this.cancelBtn.addEventListener("click", () => this.closeModal());
    this.noteForm.addEventListener("submit", (e) => this.handleFormSubmit(e));
    this.searchInput.addEventListener("input", (e) =>
      this.handleSearch(e.target.value)
    );

    // Close modal when clicking outside
    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeModal();
      }
      if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        this.openModal();
      }
    });
  }

  loadNotes() {
    const stored = localStorage.getItem("neo-notes");
    return stored ? JSON.parse(stored) : [];
  }

  saveNotes() {
    localStorage.setItem("neo-notes", JSON.stringify(this.notes));
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  openModal(noteId = null) {
    this.currentNoteId = noteId;
    const note = noteId ? this.notes.find((n) => n.id === noteId) : null;

    this.modalTitle.textContent = note ? "Edit Note" : "Add New Note";
    document.getElementById("noteTitle").value = note ? note.title : "";
    document.getElementById("noteContent").value = note ? note.content : "";

    this.modal.classList.add("active");
    document.body.style.overflow = "hidden";

    // Focus on title input
    setTimeout(() => {
      document.getElementById("noteTitle").focus();
    }, 100);
  }

  closeModal() {
    this.modal.classList.remove("active");
    document.body.style.overflow = "auto";
    this.currentNoteId = null;
    this.noteForm.reset();
  }

  handleFormSubmit(e) {
    e.preventDefault();

    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !content) return;

    if (this.currentNoteId) {
      // Edit existing note
      const noteIndex = this.notes.findIndex(
        (n) => n.id === this.currentNoteId
      );
      if (noteIndex > -1) {
        this.notes[noteIndex].title = title;
        this.notes[noteIndex].content = content;
        this.notes[noteIndex].updatedAt = new Date().toISOString();
      }
    } else {
      // Create new note
      const newNote = {
        id: this.generateId(),
        title,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.notes.unshift(newNote);
    }

    this.saveNotes();
    this.closeModal();
    this.applyCurrentFilter();
    this.updateStats();
  }

  deleteNote(id) {
    if (confirm("Are you sure you want to delete this note?")) {
      this.notes = this.notes.filter((note) => note.id !== id);
      this.saveNotes();
      this.applyCurrentFilter();
      this.updateStats();
    }
  }

  handleSearch(query) {
    const searchTerm = query.toLowerCase().trim();

    if (!searchTerm) {
      this.filteredNotes = [...this.notes];
    } else {
      this.filteredNotes = this.notes.filter(
        (note) =>
          note.title.toLowerCase().includes(searchTerm) ||
          note.content.toLowerCase().includes(searchTerm)
      );
    }

    this.renderNotes();
  }

  applyCurrentFilter() {
    const searchTerm = this.searchInput.value.toLowerCase().trim();
    this.handleSearch(searchTerm);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    if (diffDays <= 7) return `${diffDays - 1} days ago`;

    return date.toLocaleDateString();
  }

  truncateContent(content, maxLength = 150) {
    return content.length > maxLength
      ? content.substring(0, maxLength) + "..."
      : content;
  }

  renderNotes() {
    if (this.filteredNotes.length === 0) {
      this.notesGrid.style.display = "none";
      this.emptyState.style.display = "block";
      return;
    }

    this.notesGrid.style.display = "grid";
    this.emptyState.style.display = "none";

    this.notesGrid.innerHTML = this.filteredNotes
      .map(
        (note) => `
                    <div class="note-card" data-note-id="${note.id}">
                        <div class="note-header">
                            <div class="note-title">${this.escapeHtml(
                              note.title
                            )}</div>
                            <div class="note-actions">
                                <button class="note-btn edit" onclick="app.openModal('${
                                  note.id
                                }')">Edit</button>
                                <button class="note-btn delete" onclick="app.deleteNote('${
                                  note.id
                                }')">Del</button>
                            </div>
                        </div>
                        <div class="note-content">${this.escapeHtml(
                          this.truncateContent(note.content)
                        )}</div>
                        <div class="note-date">${this.formatDate(
                          note.createdAt
                        )}</div>
                    </div>
                `
      )
      .join("");

    // Add stagger animation
    const cards = this.notesGrid.querySelectorAll(".note-card");
    cards.forEach((card, index) => {
      card.style.animationDelay = `${index * 0.1}s`;
    });
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  updateStats() {
    const total = this.notes.length;
    const today = this.getTodayNotesCount();
    const week = this.getWeekNotesCount();

    document.getElementById("totalNotes").textContent = total;
    document.getElementById("todayNotes").textContent = today;
    document.getElementById("weekNotes").textContent = week;
  }

  getTodayNotesCount() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.notes.filter((note) => {
      const noteDate = new Date(note.createdAt);
      noteDate.setHours(0, 0, 0, 0);
      return noteDate.getTime() === today.getTime();
    }).length;
  }

  getWeekNotesCount() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    return this.notes.filter((note) => new Date(note.createdAt) >= weekAgo)
      .length;
  }
}

// Initialize the app
const app = new NeoNotesApp();

// Add some sample data for demonstration (only if no notes exist)
if (app.notes.length === 0) {
  const sampleNotes = [
    {
      id: "sample1",
      title: "Welcome to Neo Notes!",
      content:
        "This is your first note in the brutalist note-taking experience. You can edit, delete, or create new notes. The design is bold, functional, and gets things done!",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "sample2",
      title: "Features Overview",
      content:
        "Neo Notes includes:\n• Create, edit, and delete notes\n• Search functionality\n• Local storage persistence\n• Responsive bento grid layout\n• Laravel-inspired color scheme\n• Neo-brutalist design",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  app.notes = sampleNotes;
  app.saveNotes();
  app.filteredNotes = [...app.notes];
  app.renderNotes();
  app.updateStats();
}
