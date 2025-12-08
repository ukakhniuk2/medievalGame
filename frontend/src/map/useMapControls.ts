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

    // Функция для ограничения смещения камеры в пределах карты
    const clampOffset = (offsetX: number, offsetY: number, scale: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return { offsetX, offsetY };

        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const mapWidth = state.size * state.cellSize * scale;
        const mapHeight = state.size * state.cellSize * scale;

        let clampedX = offsetX;
        let clampedY = offsetY;

        // Если карта больше экрана по горизонтали
        if (mapWidth > canvasWidth) {
            // Ограничиваем offsetX между (canvasWidth - mapWidth) и 0
            // canvasWidth - mapWidth будет отрицательным числом
            clampedX = Math.max(canvasWidth - mapWidth, Math.min(0, offsetX));
        } else {
            // Если карта меньше экрана - центрируем
            clampedX = (canvasWidth - mapWidth) / 2;
        }

        // Если карта больше экрана по вертикали
        if (mapHeight > canvasHeight) {
            // Ограничиваем offsetY между (canvasHeight - mapHeight) и 0
            clampedY = Math.max(canvasHeight - mapHeight, Math.min(0, offsetY));
        } else {
            // Если карта меньше экрана - центрируем
            clampedY = (canvasHeight - mapHeight) / 2;
        }

        return {
            offsetX: clampedX,
            offsetY: clampedY,
        };
    };

    // Зум колёсиком
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();

        const newScale = Math.min(4, Math.max(0.3, state.scale - e.deltaY * 0.001));

        // Применяем ограничения после зума
        const clamped = clampOffset(state.offsetX, state.offsetY, newScale);

        setState({ ...state, scale: newScale, ...clamped });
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

        const newOffsetX = state.offsetX + dx;
        const newOffsetY = state.offsetY + dy;

        // Применяем ограничения
        const clamped = clampOffset(newOffsetX, newOffsetY, state.scale);

        setState({
            ...state,
            ...clamped,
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
        dragging,
    };
}
