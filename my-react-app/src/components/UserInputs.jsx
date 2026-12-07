import { useState } from 'react';

/**
 * Number input for how many courts the table has.
 *
 * @param {Object} props
 * @param {number} props.courts - The current number of courts
 * @param {(n: number) => void} props.onCourtsChange - Called with a valid new court count
 * @returns {JSX.Element} A labelled number input
 */
export function CourtSize({ courts, onCourtsChange }) {
  // What's in the box right now; can be empty or invalid while typing
  const [text, setText] = useState(String(courts));

  function handleChange(e) {
    const value = e.target.value;
    setText(value);

    const n = Number(value);
    if (Number.isInteger(n) && n >= 1 && n <= 20) {
      onCourtsChange(n); // only pass valid numbers up
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="courts" className="text-sm font-medium text-gray-600">Courts</label>
      <input
        id="courts"
        type="number"
        min="1"
        max="20"
        value={text}
        onChange={handleChange}
        className="w-full rounded border border-gray-300 bg-white px-2 py-1 focus:outline-2 focus:outline-gray-800"
      />
    </div>
  );
}

/**
 * Number Input for time slotduration
 * 
 * @param {Object} props
 * @param {number} props.duration - current duration for time slots
 * @param {(n: number) => void} props.onCourtChange - Called with a valid new time slot duration
 * @returns {JSX.Element} A labelled number input
 */
export function TimeSlotDuration({newDuration, onDurationChange}) {
  const[duration, setSlot] = useState(String(newDuration))

  function handleChange(e) {
    const value = e.target.value;
    setSlot(value);

    const n = Number(value); 
    onDurationChange(n)
  }

  return(
    <div className="flex flex-col gap-1">
      <label htmlFor='durations' className="text-sm font-medium text-gray-600">Slot length (min)</label>
      <input 
        id='durations'
        type='number'
        min='20'
        max='120'
        value={duration}
        onChange={handleChange}
        className="w-full rounded border border-gray-300 bg-white px-2 py-1 focus:outline-2 focus:outline-gray-800"
      />
    </div>
  )
}

