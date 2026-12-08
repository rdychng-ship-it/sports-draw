/**
 * A small "×" button that appears when its parent is hovered.
 * The parent element needs the `group` class for the hover effect.
 *
 * @param {Object} props
 * @param {string} props.label - What the button removes, read out by screen readers, e.g. "Remove Meow"
 * @param {() => void} props.onRemove - Called when the button is clicked
 * @param {string} [props.className] - Extra classes, e.g. the text colour
 * @returns {JSX.Element} The remove button
 */
export default function RemoveButton({ label, onRemove, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`rounded px-1 leading-none opacity-0 transition-opacity hover:bg-black/20 focus:opacity-100 group-hover:opacity-100 ${className}`}
      onClick={(e) => {
        e.stopPropagation(); // don't let the click reach the parent
        onRemove();
      }}
    >
      ×
    </button>
  );
}
