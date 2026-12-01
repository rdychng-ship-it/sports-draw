import { resizeGrid } from './grid'
import { applyDrop, autoApply } from './schedule'

export function cellsReducer(cells, action) {
    switch (action.type) {
        case 'drop': 
        return applyDrop(cells, action.gamesById, action.row, action.col,
            action.gameId, action.rOrigin, action.cOrigin) ?? cells;
        
        case 'autofill':
            return autoApply(cells, action.gamesById);
        
        case 'resize': 
            return resizeGrid(cells, action.rows, action.cols);

        default:
            throw new Error(`Unknown cells action ${action.type}`);
    }
}