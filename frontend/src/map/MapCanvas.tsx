import React, { useEffect, useRef, useState } from "react";
import type { MapState } from "./types";
import { renderMap } from "./MapRenderer";
import { useMapControls } from "./useMapControls";

interface Props {
    size?: number;
    cellSize?: number;
    onSelect: (cell: { x: number; y: number }) => void;
}

const MapCanvas: React.FC<Props> = ({ size = 1000, cellSize = 32, onSelect }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [state, setState] = useState<MapState>({
        size,
        cellSize,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
    });

    const controls = useMapControls(canvasRef, state, setState, onSelect);
    const { dragging } = controls;

    // подписка на события мыши
    useEffect(() => {
        const canvas = canvasRef.current!;

        canvas.addEventListener("wheel", controls.onWheel);
        canvas.addEventListener("mousedown", controls.onMouseDown);
        window.addEventListener("mousemove", controls.onMouseMove);
        window.addEventListener("mouseup", controls.onMouseUp);
        canvas.addEventListener("click", controls.onClick);

        return () => {
            canvas.removeEventListener("wheel", controls.onWheel);
            canvas.removeEventListener("mousedown", controls.onMouseDown);
            window.removeEventListener("mousemove", controls.onMouseMove);
            window.removeEventListener("mouseup", controls.onMouseUp);
            canvas.removeEventListener("click", controls.onClick);
        };
    }, [controls]);

    // рендер каждый кадр
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d")!;
        renderMap(ctx, state);
    }, [state]);

    return (
        <canvas
            ref={canvasRef}
            width={window.innerWidth}
            height={window.innerHeight}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                display: "block",
                cursor: dragging ? "grabbing" : "default",
            }}
        />
    );
};

export default MapCanvas;
