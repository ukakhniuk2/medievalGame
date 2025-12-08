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

    // Функция для ограничения смещения камеры в пределах карты
    const clampOffset = (offsetX: number, offsetY: number, scale: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return { offsetX, offsetY };

        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const mapWidth = state.size * state.cellSize * scale;
        const mapHeight = state.size * state.cellSize * scale;

        // Если карта меньше canvas, центрируем
        let minX = 0;
        let maxX = 0;
        let minY = 0;
        let maxY = 0;

        if (mapWidth > canvasWidth) {
            // Карта больше экрана - ограничиваем, чтобы не было пустого пространства
            minX = canvasWidth - mapWidth;
            maxX = 0;
        } else {
            // Карта меньше экрана - центрируем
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


    // Зум колёсиком
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();

        const canvas = canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();

        // Позиция курсора относительно canvas
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Позиция курсора на карте ДО зума
        const mouseMapX = (mouseX - state.offsetX) / state.scale;
        const mouseMapY = (mouseY - state.offsetY) / state.scale;

        const newScale = Math.min(4, Math.max(0.2, state.scale - e.deltaY * 0.001));

        // Новый offset чтобы та же точка карты осталась под курсором
        const newOffsetX = mouseX - mouseMapX * newScale;
        const newOffsetY = mouseY - mouseMapY * newScale;

        // Применяем ограничения после зума
        const clamped = clampOffset(newOffsetX, newOffsetY, newScale);

        setState({ ...state, scale: newScale, ...clamped });
    };

    // начало перетаскивания
    const onMouseDown = (e: MouseEvent) => {
        setDragging(true);
        setHasMoved(false); // Сбрасываем флаг движения
        setLast({ x: e.clientX, y: e.clientY });
    };

    // движение карты
    const onMouseMove = (e: MouseEvent) => {
        if (!dragging) return;

        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;

        // Если была хоть какое-то движение, ставим флаг
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
            setHasMoved(true);
        }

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
        // Если было движение - не выбираем клетку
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
