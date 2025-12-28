import type { MapState } from "./types";

export function renderMap(
    ctx: CanvasRenderingContext2D,
    state: MapState
) {
    const { size, cellSize, scale, offsetX, offsetY } = state;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();

    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    ctx.strokeStyle = "#cfcfcf";
    ctx.lineWidth = 1 / scale;

    for (let x = 0; x <= size; x++) {
        ctx.beginPath();
        ctx.moveTo(x * cellSize, 0);
        ctx.lineTo(x * cellSize, size * cellSize);
        ctx.stroke();
    }

    for (let y = 0; y <= size; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * cellSize);
        ctx.lineTo(size * cellSize, y * cellSize);
        ctx.stroke();
    }

    if (state.hoveredCell) {
        ctx.fillStyle = "rgba(128, 128, 128, 0.5)";
        ctx.fillRect(
            state.hoveredCell.x * cellSize,
            state.hoveredCell.y * cellSize,
            cellSize,
            cellSize
        );
    }

    ctx.restore();
}
