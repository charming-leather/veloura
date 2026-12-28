
import { useMemo, useState } from 'react'
import {
  BookOpen,
  Pin,
  Plus,
  Search,
  StickyNote,
  Store as StoreIcon,
  Trash2,
  X,
} from 'lucide-react'
import { useVeloura } from '../context/VelouraContext'
import type { NotebookNote } from '../types'
import './Notebook.css'

function Notebook() {
  const {
    stores,
    notebookNotes,
    addNotebookNote,
    updateNotebookNote,
    deleteNotebookNote,
    toggleNotebookNotePin,
  } = useVeloura()

  const [selectedNotebook, setSelectedNotebook] = useState('general')
  const [searchTerm, setSearchTerm] = useState('')
  const [showPinnedOnly, setShowPinnedOnly] = useState(false)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<NotebookNote | null>(null)
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')

  const selectedStore = stores.find(
    (store) => store.id === selectedNotebook,
  )

  const visibleNotes = useMemo(() => {
    return notebookNotes
      .filter((note) =>
        selectedNotebook === 'general'
          ? !note.storeId
          : note.storeId === selectedNotebook,
      )
      .filter((note) => {
        const search = searchTerm.toLowerCase()

        return (
          note.title.toLowerCase().includes(search) ||
          note.content.toLowerCase().includes(search)
        )
      })
      .filter((note) => !showPinnedOnly || note.isPinned)
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) {
          return Number(b.isPinned) - Number(a.isPinned)
        }

        return (
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
        )
      })
  }, [notebookNotes, selectedNotebook, searchTerm, showPinnedOnly])

  function openNewNote() {
    setEditingNote(null)
    setNoteTitle('')
    setNoteContent('')
    setIsEditorOpen(true)
  }

  function openEditNote(note: NotebookNote) {
    setEditingNote(note)
    setNoteTitle(note.title)
    setNoteContent(note.content)
    setIsEditorOpen(true)
  }

  function closeEditor() {
    setIsEditorOpen(false)
    setEditingNote(null)
    setNoteTitle('')
    setNoteContent('')
  }

  function saveNote() {
    if (!noteTitle.trim() && !noteContent.trim()) return

    const now = new Date().toISOString()

    if (editingNote) {
      updateNotebookNote({
        ...editingNote,
        title: noteTitle.trim() || 'Untitled note',
        content: noteContent,
        updatedAt: now,
      })
    } else {
      addNotebookNote({
        id: crypto.randomUUID(),
        title: noteTitle.trim() || 'Untitled note',
        content: noteContent,
        storeId:
          selectedNotebook === 'general'
            ? undefined
            : selectedNotebook,
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      })
    }

    closeEditor()
  }

  function handleDeleteNote(noteId: string) {
    if (window.confirm('Are you sure you want to delete this note?')) {
      deleteNotebookNote(noteId)
      closeEditor()
    }
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat('en-ZA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(date))
  }

  const pinnedCount = notebookNotes.filter(
    (note) =>
      note.isPinned &&
      (selectedNotebook === 'general'
        ? !note.storeId
        : note.storeId === selectedNotebook),
  ).length

  return (
    <section
      className="notebook-page"
      style={{
        '--notebook-color': selectedStore?.color ?? '#c32a79',
      } as React.CSSProperties}
    >
      <div className="notebook-header">
        <div>
          <p className="notebook-eyebrow">VELOURA WORKSPACE</p>
          <h1>My Notebook</h1>
          <p className="notebook-description">
            A little space for your ideas, plans and business notes.
          </p>
        </div>

        <button
          className="notebook-add-button"
          onClick={openNewNote}
          type="button"
        >
          <Plus size={18} />
          <span>New note</span>
        </button>
      </div>

      <div className="notebook-collections">
        <button
          type="button"
          className={`notebook-collection-card general-collection ${
            selectedNotebook === 'general' ? 'active' : ''
          }`}
          onClick={() => {
            setSelectedNotebook('general')
            setShowPinnedOnly(false)
          }}
        >
          <div className="notebook-collection-icon">
            <BookOpen size={22} />
          </div>

          <div>
            <h3>General Notebook</h3>
            <p>
              {notebookNotes.filter((note) => !note.storeId).length} notes
            </p>
          </div>
        </button>

        {stores.map((store) => {
          const count = notebookNotes.filter(
            (note) => note.storeId === store.id,
          ).length

          return (
            <button
              key={store.id}
              type="button"
              className={`notebook-collection-card ${
                selectedNotebook === store.id ? 'active' : ''
              }`}
              style={{ '--store-color': store.color } as React.CSSProperties}
              onClick={() => {
                setSelectedNotebook(store.id)
                setShowPinnedOnly(false)
              }}
            >
              <div className="notebook-collection-icon">
                <StoreIcon size={21} />
              </div>

              <div>
                <h3>{store.name}</h3>
                <p>{count} notes</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="notebook-content">
        <div className="notebook-section-heading">
          <div>
            <p className="notebook-eyebrow">YOUR COLLECTION</p>
            <h2>
              {selectedNotebook === 'general'
                ? 'General Notebook'
                : selectedStore?.name ?? 'Store Notebook'}
            </h2>
          </div>

          <button
            type="button"
            className={`notebook-filter-button ${
              showPinnedOnly ? 'active' : ''
            }`}
            onClick={() => setShowPinnedOnly((current) => !current)}
          >
            <Pin size={15} />
            Pinned
            <span>{pinnedCount}</span>
          </button>
        </div>

        <div className="notebook-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search your notes..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchTerm('')}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {visibleNotes.length > 0 ? (
          <div className="notebook-notes-grid">
            {visibleNotes.map((note) => (
              <article
                key={note.id}
                className="notebook-note-card"
                onClick={() => openEditNote(note)}
              >
                <div className="notebook-note-top">
                  <StickyNote size={18} />

                  <button
                    type="button"
                    className={`notebook-pin-button ${
                      note.isPinned ? 'pinned' : ''
                    }`}
                    aria-label={
                      note.isPinned ? 'Unpin note' : 'Pin note'
                    }
                    onClick={(event) => {
                      event.stopPropagation()
                      toggleNotebookNotePin(note.id)
                    }}
                  >
                    <Pin size={16} />
                  </button>
                </div>

                <h3>{note.title}</h3>

                <p className="notebook-note-preview">
                  {note.content || 'No additional content...'}
                </p>

                <div className="notebook-note-footer">
                  <span>Updated {formatDate(note.updatedAt)}</span>
                  {note.isPinned && <span className="pinned-label">Pinned</span>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="notebook-empty-state">
            <div className="notebook-empty-icon">
              <BookOpen size={30} />
            </div>

            <h3>
              {searchTerm
                ? 'No matching notes'
                : showPinnedOnly
                  ? 'No pinned notes yet'
                  : 'Your notebook is waiting'}
            </h3>

            <p>
              {searchTerm
                ? 'Try another search term.'
                : showPinnedOnly
                  ? 'Pin an important note to find it here quickly.'
                  : 'Start writing down your ideas, plans and reminders.'}
            </p>

            {!searchTerm && !showPinnedOnly && (
              <button
                type="button"
                className="notebook-empty-button"
                onClick={openNewNote}
              >
                <Plus size={17} />
                Create your first note
              </button>
            )}
          </div>
        )}
      </div>

      {isEditorOpen && (
        <div className="notebook-modal-backdrop">
          <div
            className="notebook-editor"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notebook-editor-title"
          >
            <div className="notebook-editor-header">
              <div>
                <p className="notebook-eyebrow">
                  {editingNote ? 'EDIT NOTE' : 'NEW NOTE'}
                </p>
                <h2 id="notebook-editor-title">
                  {editingNote ? 'Update your note' : 'Create a note'}
                </h2>
              </div>

              <button
                type="button"
                className="notebook-close-button"
                aria-label="Close editor"
                onClick={closeEditor}
              >
                <X size={20} />
              </button>
            </div>

            <label className="notebook-field">
              Note title
              <input
                type="text"
                placeholder="Give your note a title..."
                value={noteTitle}
                onChange={(event) => setNoteTitle(event.target.value)}
                autoFocus
              />
            </label>

            <label className="notebook-field">
              Your thoughts
              <textarea
                placeholder="Start writing here..."
                value={noteContent}
                onChange={(event) => setNoteContent(event.target.value)}
                rows={10}
              />
            </label>

            <p className="notebook-editor-location">
              Saving to: <strong>
                {selectedNotebook === 'general'
                  ? 'General Notebook'
                  : selectedStore?.name}
              </strong>
            </p>

            <div className="notebook-editor-actions">
              {editingNote && (
                <button
                  type="button"
                  className="notebook-delete-button"
                  onClick={() => handleDeleteNote(editingNote.id)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              )}

              <button
                type="button"
                className="notebook-cancel-button"
                onClick={closeEditor}
              >
                Cancel
              </button>

              <button
                type="button"
                className="notebook-save-button"
                onClick={saveNote}
                disabled={!noteTitle.trim() && !noteContent.trim()}
              >
                Save note
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Notebook
