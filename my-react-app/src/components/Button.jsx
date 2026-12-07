/**
 * A styled button used throughout the app.
 *
 * @param {Object} props
 * @param {boolean} [props.active] - Highlights the button, e.g. the selected group or view
 * @param {import('react').ReactNode} props.children - The button's label
 * @returns {JSX.Element} A button with the app's shared styling
 */
export default function Button({ active = false, children, ...rest }) {
  return (
    <button
      type="button"
      className={`rounded border px-3 py-1 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        active
          ? 'border-gray-800 bg-gray-800 text-white'
          : 'border-gray-300 bg-white hover:bg-gray-100'
      }`}
      {...rest}
    >
      {children}
    </button>
  );
}
