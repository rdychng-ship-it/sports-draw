import { DRAG_TYPE } from '../utils/groups';
import { timeSlotDuration } from '../utils/time';

/**
 * Renders the schedule table.
 *
 * @param {Object} props
 * @param {(string|null)[][]} props.cells - The schedule grid of game ids
 * @param {Object<string, { id: string, label: string, color: string }>} props.gamesById
 *   Display-ready games keyed by id, used for each cell's label and colour
 * @param {(row: number, col: number, gameId: string, r_origin: number|null, c_origin: number|null) => void} props.onTeamDrop
 *   Called when a game is dropped on a cell
 * @param {(row: number, col: number) => void} props.onClearCell - Empties a cell, sending its game back to the list
 * @returns {JSX.Element} The schedule table with court and time labels, where games can be dropped, moved and colour-coded by group
 */
export default function Table({ cells, gamesById, duration, onTeamDrop, onClearCell }) {
  let time = '8:00';

  return (
    <table className="w-full border-collapse bg-white text-sm">
      <tbody>
        {cells.map((row, i) => (
          <tr key={i}>
            {row.map((gameId, j) => {
              const isLabel = i === 0 || j === 0;
              const game = !isLabel && gameId ? gamesById[gameId] : undefined;
              
              return (
                <td
                  key={j}
                  className={`group border border-gray-300 px-3 py-2 text-center ${
                    isLabel ? 'bg-gray-100 font-semibold text-gray-700' : ''
                  } ${game ? 'cursor-grab font-medium text-white active:cursor-grabbing' : ''}`}
                  style={game ? { backgroundColor: game.color } : undefined}
                  // Only cells holding a game can be dragged
                  draggable={!isLabel && gameId !== null}
                  onDragStart={(e) =>
                    e.dataTransfer.setData(
                      DRAG_TYPE,
                      JSON.stringify({ dropped: gameId, r_origin: i, c_origin: j })
                    )
                  }
                  // Allow drops only on game cells, and only for our own drag data
                  onDragOver={(e) => {
                    if (!isLabel && e.dataTransfer.types.includes(DRAG_TYPE)) {
                      e.preventDefault();
                    }
                  }}
                  onDrop={(e) => {
                    const raw = e.dataTransfer.getData(DRAG_TYPE);
                    if (!raw) return; // not our data
                    const data = JSON.parse(raw);
                    onTeamDrop(i, j, data.dropped, data.r_origin, data.c_origin);
                  }}
                >
                  {i === 0 && j === 0 ? 'Time'
                    : i === 0 ? `Court ${j}`
                    : j === 0 ? timeSlotDuration(time, (i - 1) * duration)
                    : game ? (
                      <div className="flex items-center justify-between gap-2">
                        <span>{game.label}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${game.label} from the schedule`}
                          title="Remove from schedule"
                          className="rounded px-1 leading-none text-white/80 opacity-0 hover:bg-black/20 hover:text-white focus:opacity-100 group-hover:opacity-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClearCell(i, j);
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) 
                    : ''}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
