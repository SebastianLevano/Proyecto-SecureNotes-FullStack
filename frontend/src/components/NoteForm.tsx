import { Save } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Note } from "../types";

type NoteFormProps = {
  selectedNote: Note | null;
  onSubmit: (input: { title: string; content: string }) => Promise<void>;
  onCancelEdit: () => void;
};

export function NoteForm({ selectedNote, onSubmit, onCancelEdit }: NoteFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(selectedNote?.title ?? "");
    setContent(selectedNote?.content ?? "");
  }, [selectedNote]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);

    try {
      await onSubmit({ title, content });
      setTitle("");
      setContent("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="note-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>{selectedNote ? "Editar nota" : "Nueva nota"}</h2>
        {selectedNote && (
          <button type="button" className="ghost-button" onClick={onCancelEdit}>
            Cancelar
          </button>
        )}
      </div>

      <label>
        Título
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ej. Pendientes del sprint"
          maxLength={150}
          required
        />
      </label>

      <label>
        Contenido
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Escribe los detalles importantes..."
          required
        />
      </label>

      <button type="submit" disabled={saving}>
        <Save size={18} />
        {saving ? "Guardando" : "Guardar"}
      </button>
    </form>
  );
}
