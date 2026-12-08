import { useState } from "react";
import Button from './Button';
/**
 * A "+" button that turns into a text box for adding a named item (a group or a team).
 * The name is checked with `validate` before `onAdd` is called; if it fails, the
 * box stays open and the error is shown underneath.
 *
 * @param {Object} props
 * @param {(name: string) => void} props.onAdd - Called with the trimmed name once it passes validation
 * @param {string} [props.placeholder='name'] - Placeholder text for the box
 * @param {(name: string) => string|null} [props.validate] - Returns an error message, or null if the name is fine
 * @returns {JSX.Element} The "+" button, or the text box while editing
 */
export function AddItemButton({onAdd, placeholder='name', validate}) {
    const [text, setText] = useState("");
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState(null);

    function close() {
        setEditing(false);
        setText('');
        setError(null);
    }

    function handleSubmit(e) {
        e.preventDefault();
        const problem = validate ? validate(text) : null;
        if (problem) {
          setError(problem);
          return;
        }
        onAdd(text.trim());
        close();
    }

    if (!editing) {
        return <Button onClick={() => setEditing(true)}>+</Button>;
    }

    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-1">
        <div className="flex gap-2">
          <input
            autoFocus
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null); // clear the message as soon as they edit
            }}
            onKeyDown={(e) => e.key === 'Escape' && close()}
            placeholder={placeholder}
            className="w-32 rounded border border-gray-300 px-2 py-1 text-sm"
          />
          <button type="submit" className="rounded bg-gray-800 px-3 py-1 text-sm text-white">
            Add
          </button>
          <Button onClick={close}>Cancel</Button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    );
}