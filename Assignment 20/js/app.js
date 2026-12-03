const STORAGE_KEY = "notes";
const LAST_COLOR_KEY = "lastColor";
const EDIT_NOTE_KEY = "editNoteId";
const TOAST_KEY = "toastMessage";

let notes = [];

let visibleCount = 10;

let selectedColor = "#DEC1EB";

let editingNoteId = null;

let hasUnsavedChanges = false;

const notesGrid = document.getElementById("notes-grid");

const emptyState = document.getElementById("empty-state");

const overlay = document.getElementById("overlay");

const noteModal = document.getElementById("note-modal");

const newNoteBtn = document.getElementById("new-note-btn");

const deleteAllBtn = document.getElementById("delete-all-btn");

const saveNoteBtn = document.getElementById("save-note-btn");

const loadMoreBtn = document.querySelector(".load-more-btn");

const noteTitleInput = document.getElementById("note-title");

const imageUrlInput = document.getElementById("image-url");

const noteContentInput = document.getElementById("note-content");

const titleError = document.getElementById("title-error");

const contentError = document.getElementById("content-error");

const colorOptions = document.querySelectorAll(".color-option");

const deleteAllModal = document.getElementById("delete-all-modal");

const confirmDeleteAllBtn = document.getElementById("confirm-delete-all-btn");

const closeNoteModalBtn = document.getElementById("close-note-modal-btn");

const closeDeleteAllModalBtn = document.getElementById("close-delete-all-modal-btn");

const closeConfirmModalBtn = document.getElementById("close-confirm-modal-btn");

const confirmModal = document.getElementById("confirm-modal");

const confirmCloseBtn = document.getElementById("confirm-close-btn");

const toastContainer = document.querySelector(".toast-container");


init();

const activeColor = document.querySelector(".color-option.selected");
if (activeColor) {
    addCheckmark(activeColor);
}

function init() {

    loadNotes();

    loadLastColor();

    renderNotes();

    bindEvents();

    checkEditMode();

    showPendingToast();

}

function checkEditMode() {

    const editId = Number(localStorage.getItem(EDIT_NOTE_KEY));

    if (!editId) {
        return;
    }

    const note = notes.find(note => note.id === editId);

    if (!note) {
        return;
    }

    editingNoteId = editId;

    noteTitleInput.value = note.title;

    imageUrlInput.value = note.imageUrl || "";

    noteContentInput.value = note.content;

    selectedColor = note.color;

    colorOptions.forEach(option => {
        option.classList.remove("selected");
        if (option.dataset.color === note.color) {
            option.classList.add("selected");
            addCheckmark(option);
        }

    });

    validateForm();

    openModal(noteModal);

    localStorage.removeItem(EDIT_NOTE_KEY);
}

function bindEvents() {

    newNoteBtn.addEventListener("click", openNewNoteModal);

    saveNoteBtn.addEventListener("click", saveNote);

    closeNoteModalBtn.addEventListener("click", attemptCloseModal);

    deleteAllBtn.addEventListener("click", openDeleteAllModal);

    confirmDeleteAllBtn.addEventListener("click", deleteAllNotes);

    closeDeleteAllModalBtn.addEventListener("click", closeDeleteAllModal);

    confirmCloseBtn.addEventListener("click", forceCloseModal);

    closeConfirmModalBtn.addEventListener("click", closeConfirmModal);

    loadMoreBtn.addEventListener("click", loadMoreNotes);

    // noteTitleInput.addEventListener("input", validateForm);

    // noteContentInput.addEventListener("input", validateForm);

    noteTitleInput.addEventListener("input", handleInputChange);

    noteContentInput.addEventListener("input", handleInputChange);

    imageUrlInput.addEventListener("input", handleInputChange);

    noteTitleInput.addEventListener("blur", validateTitleField);

    noteContentInput.addEventListener("blur", validateContentField);

    colorOptions.forEach(option => {

        option.addEventListener(
            "click",
            function () {
                selectColor(this);
            }
        );
    });

    notesGrid.addEventListener("click", handleCardClick);
}

function attemptCloseModal() {

    const hasContent =
        noteTitleInput.value.trim() ||
        imageUrlInput.value.trim() ||
        noteContentInput.value.trim();

    if (!hasContent || !hasUnsavedChanges) {

        closeNoteModal();

        return;
    }

    // overlay.classList.add("active");
    confirmModal.classList.add("active");

}

function forceCloseModal() {
    confirmModal.classList.remove("active");
    hasUnsavedChanges = false;
    clearForm();
    closeNoteModal();
}

function closeConfirmModal() {

    confirmModal.classList.remove("active");
}

function loadNotes() {
    const storedNotes = localStorage.getItem(STORAGE_KEY);
    notes = storedNotes ? JSON.parse(storedNotes) : [];
}

function saveNotes() {

    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function loadLastColor() {

    const savedColor = localStorage.getItem(LAST_COLOR_KEY);

    if (savedColor) {
        selectedColor = savedColor;
    }
}

function saveLastColor() {

    localStorage.setItem(LAST_COLOR_KEY, selectedColor);
}

function showToast(message) {

    const toast = document.createElement("div");

    toast.className = "toast";

    toast.textContent = message;

    toastContainer.append(toast);

    setTimeout(() => {
        $(toast).fadeOut(300, function () {
            $(this).remove();
        });
    }, 3000);
}

function showPendingToast() {

    const message = localStorage.getItem(TOAST_KEY);

    if (!message) {

        return;

    }

    showToast(message);

    localStorage.removeItem(TOAST_KEY);
}

function validateForm() {
    const title = noteTitleInput.value.trim();

    const content = noteContentInput.value.trim();

    const isValid = title && content;

    saveNoteBtn.disabled = !isValid;
}

function handleInputChange() {
    hasUnsavedChanges = true;

    validateForm();

    validateTitleField();

    validateContentField();

}

function validateTitleField() {
    const isEmpty = !noteTitleInput.value.trim();

    titleError.classList.toggle("show", isEmpty);

    noteTitleInput.classList.toggle("input-error", isEmpty);
}

function validateContentField() {
    const isEmpty = !noteContentInput.value.trim();

    contentError.classList.toggle("show", isEmpty);

    noteContentInput.classList.toggle("input-error", isEmpty);
}

function addCheckmark(button) {
    button.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-6">
            <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m4.5 12.75 6 6 9-13.5" />
        </svg>
    `;
}

function selectColor(button) {
    colorOptions.forEach(option => {
        option.classList.remove("selected");
        option.innerHTML = "";
    });
    button.classList.add("selected");
    addCheckmark(button);
    selectedColor = button.dataset.color;
}

function saveNote() {
    const title = noteTitleInput.value.trim();

    const imageUrl = imageUrlInput.value.trim();

    const content = noteContentInput.value.trim();

    const currentTime = Date.now();

    if (editingNoteId) {
        const existingNote = notes.find(note => note.id === editingNoteId);

        if (existingNote) {
            existingNote.title = title;

            existingNote.imageUrl = imageUrl;

            existingNote.content = content;

            existingNote.color = selectedColor;

            existingNote.updatedAt = currentTime;

            showToast("Note updated successfully");
        }

        editingNoteId = null;

    } else {

        const note = {
            id: currentTime,

            title,

            imageUrl,

            content,

            color: selectedColor,

            createdAt: currentTime,

            updatedAt: currentTime

        };

        notes.unshift(note);
        showToast("Note added successfully");
    }

    sortNotes();

    saveLastColor();

    saveNotes();

    renderNotes();

    closeNoteModal();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    hasUnsavedChanges = false;
}

function openModal(modal) {
    overlay.classList.add("active");
    modal.classList.add("active");
}

function closeModal(modal) {
    overlay.classList.remove("active");
    modal.classList.remove("active");
}

function openNewNoteModal() {
    editingNoteId = null;

    clearForm();

    hasUnsavedChanges = false;

    openModal(noteModal);
}

function closeNoteModal() {
    closeModal(noteModal);
}

function openDeleteAllModal() {
    if (!notes.length) {
        return;
    }

    openModal(deleteAllModal);

}

function closeDeleteAllModal() {
    closeModal(deleteAllModal);

}


function sortNotes() {

    notes.sort((a, b) => b.updatedAt - a.updatedAt);
}

function loadMoreNotes() {

    visibleCount += 10;

    renderNotes();
}


function deleteAllNotes() {

    notes = [];

    saveNotes();

    renderNotes();

    closeDeleteAllModal();

    showToast("All notes deleted");
}

function renderNotes() {
    notesGrid.textContent = "";
    toggleEmptyState();
    const fragment = document.createDocumentFragment();
    const visibleNotes = notes.slice(0, visibleCount);
    visibleNotes.forEach(note => {
        const card = createNoteCard(note);
        fragment.append(card);
    });
    notesGrid.append(fragment);
    toggleLoadMore();
}

function NewElement(tagName, className = "", attributes = {}) {
    const element =
        document.createElement(tagName);

    if (className) {

        element.className = className;

    }

    Object.entries(attributes)
        .forEach(([key, value]) => {

            element[key] = value;

        });

    return element;
}

function createNoteCard(note) {

    const card = NewElement("article", "note-card");

    card.dataset.id = note.id;

    card.style.backgroundColor = note.color;

    const title = NewElement("h3", "note-title",
        {
            textContent: note.title
        }
    );

    const date = NewElement("p", "note-date",
        {
            textContent: formatDate(note.updatedAt)
        }
    );

    const imageWrapper = NewElement("div", "note-image-wrapper");

    card.append(title, date);
    card.append(imageWrapper);

    if (note.imageUrl) {

        const image = NewElement("img", "note-image",
            {
                src: note.imageUrl,

                alt: note.title
            }
        );
        imageWrapper.append(image);

    }

    const preview = NewElement("p", "note-preview",
        {
            textContent:
                note.content
        }
    );

    card.append(preview);
    return card;
}

function toggleEmptyState() {

    emptyState.style.display = notes.length ? "none" : "flex";
}

function toggleLoadMore() {
    if (
        notes.length <= visibleCount
    ) {

        loadMoreBtn.style.display = "none";

        return;
    }

    loadMoreBtn.style.display = "block";
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

}

function clearForm() {
    noteTitleInput.value = "";

    imageUrlInput.value = "";

    noteContentInput.value = "";

    saveNoteBtn.disabled = true;

    colorOptions.forEach(option =>
        option.classList.remove("selected"));

    const activeColor =
        document.querySelector(`[data-color="${selectedColor}"]`);

    if (activeColor) {
        activeColor.classList.add("selected");
        addCheckmark(activeColor);
    }

    titleError.classList.remove("show");

    contentError.classList.remove("show");

    noteTitleInput.classList.remove("input-error");

    noteContentInput.classList.remove("input-error");

    hasUnsavedChanges = false;
}


function handleCardClick(event) {
    const card = event.target.closest(".note-card");

    if (!card) {
        return;
    }

    const noteId = card.dataset.id;

    window.location.href = `detail.html?id=${noteId}`;
}