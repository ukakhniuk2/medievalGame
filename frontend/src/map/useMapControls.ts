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

    // Зум колёсиком
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();

        const newScale = Math.min(4, Math.max(0.3, state.scale - e.deltaY * 0.001));

        setState({ ...state, scale: newScale });
    };

    // начало перетаскивания
    const onMouseDown = (e: MouseEvent) => {
        setDragging(true);
        setLast({ x: e.clientX, y: e.clientY });
    };

    // движение карты
    const onMouseMove = (e: MouseEvent) => {
        if (!dragging) return;

        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;

        setLast({ x: e.clientX, y: e.clientY });

        setState({
            ...state,
            offsetX: state.offsetX + dx,
            offsetY: state.offsetY + dy,
        });
    };

    const onMouseUp = () => setDragging(false);

    // выбор клетки
    const onClick = (e: MouseEvent) => {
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
    };
}
