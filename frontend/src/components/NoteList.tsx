import { Edit3, Trash2 } from "lucide-react";
import type { Note } from "../types";

type NoteListProps = {
  notes: Note[];
  onEdit: (note: Note) => void;
  onDelete: (noteId: number) => Promise<void>;
};

export function NoteList({ notes, onEdit, onDelete }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <section className="empty-state">
        <h2>Aún no tienes notas</h2>
        <p>Crea tu primera nota para verla aquí.</p>
      </section>
    );
  }

  return (
    <section className="notes-grid">
      {notes.map((note) => (
        <article className="note-card" key={note.id}>
          <div>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
          </div>
          <footer>
            <span>{new Date(note.updated_at).toLocaleDateString()}</span>
            <div className="icon-actions">
              <button type="button" onClick={() => onEdit(note)} aria-label="Editar nota">
                <Edit3 size={18} />
              </button>
              <button
                type="button"
                onClick={() => onDelete(note.id)}
                aria-label="Eliminar nota"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </footer>
        </article>
      ))}
    </section>
  );
}
