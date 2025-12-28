export interface CellCoord {
    x: number;
    y: number;
}

export interface MapState {
    size: number;
    cellSize: number;
    scale: number;
    offsetX: number;
    offsetY: number;
    hoveredCell?: CellCoord;
}
