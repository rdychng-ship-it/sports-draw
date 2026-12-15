import Button from './Button';

/**
 * The Autofill, Undo, Redo and Clear buttons above the schedule table.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../hooks/useSchedule').useSchedule>} props.schedule - The schedule from useSchedule
 * @returns {JSX.Element} A row of schedule action buttons
 */
export default function ScheduleToolbar({ schedule }) {
  return (
    <div className="flex gap-2">
      <Button onClick={schedule.autofill}>Autofill</Button>
      <Button onClick={schedule.undo} disabled={!schedule.canUndo}>
        Undo
      </Button>
      <Button onClick={schedule.redo} disabled={!schedule.canRedo}>
        Redo
      </Button>
      <Button onClick={schedule.clearAll} disabled={!schedule.canClear}>
        Clear
      </Button>
    </div>
  );
}
