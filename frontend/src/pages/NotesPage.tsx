import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { NoteForm } from "../components/NoteForm";
import { NoteList } from "../components/NoteList";
import { useAuth } from "../context/useAuth";
import { api } from "../services/api";
import { getApiErrorMessage } from "../services/getApiErrorMessage";
import type { Note } from "../types";

export function NotesPage() {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNotes() {
    try {
      const { data } = await api.get<{ notes: Note[] }>("/notes");
      setNotes(data.notes);
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "No se pudieron cargar tus notas."));
    }
  }

  useEffect(() => {
    loadNotes().finally(() => setLoading(false));
  }, []);

  async function saveNote(input: { title: string; content: string }) {
    setError("");

    try {
      if (selectedNote) {
        const { data } = await api.put<{ note: Note }>(
          `/notes/${selectedNote.id}`,
          input
        );
        setNotes((currentNotes) =>
          currentNotes.map((note) => (note.id === data.note.id ? data.note : note))
        );
        setSelectedNote(null);
        return;
      }

      const { data } = await api.post<{ note: Note }>("/notes", input);
      setNotes((currentNotes) => [data.note, ...currentNotes]);
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "No se pudo guardar la nota."));
      throw apiError;
    }
  }

  async function deleteNote(noteId: number) {
    setError("");

    try {
      await api.delete(`/notes/${noteId}`);
      setNotes((currentNotes) => currentNotes.filter((note) => note.id !== noteId));

      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
      }
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "No se pudo eliminar la nota."));
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Secure Notes</p>
          <h1>Notas de {user?.name}</h1>
        </div>
        <button type="button" className="secondary-button" onClick={logout}>
          <LogOut size={18} />
          Salir
        </button>
      </header>

      <section className="workspace">
        <NoteForm
          selectedNote={selectedNote}
          onSubmit={saveNote}
          onCancelEdit={() => setSelectedNote(null)}
        />
        <div className="notes-panel">
          {error && <p className="error-text">{error}</p>}
          {loading ? (
            <div className="screen-message">Cargando notas...</div>
          ) : (
            <NoteList notes={notes} onEdit={setSelectedNote} onDelete={deleteNote} />
          )}
        </div>
      </section>
    </main>
  );
}
