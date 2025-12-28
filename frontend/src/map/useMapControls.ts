import { useState } from "react";
import type { MapState, CellCoord } from "./types";

export function useMapControls(
    canvasRef: React.RefObject<HTMLCanvasElement | null>,
    state: MapState,
    setState: (s: MapState) => void,
    onSelect: (cell: CellCoord) => void
) {
    const [dragging, setDragging] = useState(false);
    const [last, setLast] = useState({ x: 0, y: 0 });
    const [hasMoved, setHasMoved] = useState(false);

    const clampOffset = (offsetX: number, offsetY: number, scale: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return { offsetX, offsetY };

        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const mapWidth = state.size * state.cellSize * scale;
        const mapHeight = state.size * state.cellSize * scale;

        let minX = 0;
        let maxX = 0;
        let minY = 0;
        let maxY = 0;

        if (mapWidth > canvasWidth) {
            minX = canvasWidth - mapWidth;
            maxX = 0;
        } else {
            minX = maxX = (canvasWidth - mapWidth) / 2;
        }

        if (mapHeight > canvasHeight) {
            minY = canvasHeight - mapHeight;
            maxY = 0;
        } else {
            minY = maxY = (canvasHeight - mapHeight) / 2;
        }

        return {
            offsetX: Math.max(minX, Math.min(maxX, offsetX)),
            offsetY: Math.max(minY, Math.min(maxY, offsetY)),
        };
    };

    const onWheel = (e: WheelEvent) => {
        e.preventDefault();

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();

        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const mouseMapX = (mouseX - state.offsetX) / state.scale;
        const mouseMapY = (mouseY - state.offsetY) / state.scale;

        const newScale = Math.min(4, Math.max(0.2, state.scale - e.deltaY * 0.001));

        const newOffsetX = mouseX - mouseMapX * newScale;
        const newOffsetY = mouseY - mouseMapY * newScale;

        const clamped = clampOffset(newOffsetX, newOffsetY, newScale);

        setState({ ...state, scale: newScale, ...clamped });
    };

    const onMouseDown = (e: MouseEvent) => {
        setDragging(true);
        setHasMoved(false);
        setLast({ x: e.clientX, y: e.clientY });
    };

    const onMouseMove = (e: MouseEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left - state.offsetX) / state.scale;
        const y = (e.clientY - rect.top - state.offsetY) / state.scale;

        const cellX = Math.floor(x / state.cellSize);
        const cellY = Math.floor(y / state.cellSize);

        let hoveredCell: CellCoord | undefined = undefined;
        if (cellX >= 0 && cellX < state.size && cellY >= 0 && cellY < state.size) {
            hoveredCell = { x: cellX, y: cellY };
        }

        if (!dragging) {
            if (
                state.hoveredCell?.x !== hoveredCell?.x ||
                state.hoveredCell?.y !== hoveredCell?.y
            ) {
                setState({ ...state, hoveredCell });
            }
            return;
        }

        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;

        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
            setHasMoved(true);
        }

        setLast({ x: e.clientX, y: e.clientY });

        const newOffsetX = state.offsetX + dx;
        const newOffsetY = state.offsetY + dy;

        const clamped = clampOffset(newOffsetX, newOffsetY, state.scale);

        setState({
            ...state,
            ...clamped,
            hoveredCell, // Keep track of hover even while dragging
        });
    };

    const onMouseUp = () => setDragging(false);

    const onClick = (e: MouseEvent) => {
        if (hasMoved) {
            return;
        }

        const rect = canvasRef.current!.getBoundingClientRect();

        const x = (e.clientX - rect.left - state.offsetX) / state.scale;
        const y = (e.clientY - rect.top - state.offsetY) / state.scale;

        const cellX = Math.floor(x / state.cellSize);
        const cellY = Math.floor(y / state.cellSize);

        if (cellX >= 0 && cellX < state.size && cellY >= 0 && cellY < state.size) {
            onSelect({ x: cellX, y: cellY });
        }
    };

    return {
        onWheel,
        onMouseDown,
        onMouseMove,
        onMouseUp,
        onClick,
        dragging,
    };
}
