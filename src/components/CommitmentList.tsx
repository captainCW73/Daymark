import { Check, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import type { Commitment } from "../domain/state";

type CommitmentListProps = {
  commitments: Commitment[];
  onToggle: (id: string) => void;
  onEdit?: (id: string, text: string) => void;
  onAdd?: (text: string) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
};

export function CommitmentList({ commitments, onToggle, onEdit, onAdd, onDelete, compact = false }: CommitmentListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const submitNew = (value: string) => {
    const text = value.trim();
    if (text) onAdd?.(text);
    setAdding(false);
  };

  return (
    <div className={`commitment-group ${compact ? "commitment-group--compact" : ""}`}>
      <ul className={`commitments ${compact ? "commitments--compact" : ""}`} aria-label="Today's to-do list">
        {commitments.map((item) => (
          <li className={`commitment ${item.completed ? "commitment--complete" : ""}`} key={item.id}>
            <button
              className="commitment__check"
              type="button"
              aria-label={`${item.completed ? "Mark incomplete" : "Complete"}: ${item.text}`}
              aria-pressed={item.completed}
              onClick={() => onToggle(item.id)}
            >
              {item.completed && <Check weight="bold" aria-hidden="true" />}
            </button>
            {editingId === item.id && onEdit ? (
              <input
                className="commitment__input"
                autoFocus
                defaultValue={item.text}
                maxLength={80}
                onBlur={(event) => {
                  onEdit(item.id, event.target.value.trim() || item.text);
                  setEditingId(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                  if (event.key === "Escape") setEditingId(null);
                }}
              />
            ) : (
              <button className="commitment__label" type="button" onClick={() => onEdit && setEditingId(item.id)}>
                {item.text}
              </button>
            )}
            {onDelete && (
              <button className="commitment__delete" type="button" aria-label={`Delete: ${item.text}`} onClick={() => onDelete(item.id)}>
                <Trash aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {adding ? (
        <input
          className="commitment__input commitment__input--new"
          autoFocus
          aria-label="New to-do"
          maxLength={80}
          placeholder="Add a to-do…"
          onBlur={(event) => submitNew(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") setAdding(false);
          }}
        />
      ) : onAdd ? (
        <button className="commitment__add" type="button" onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" /> Add to-do {commitments.length > 0 && <span>{commitments.length}</span>}
        </button>
      ) : null}
    </div>
  );
}
