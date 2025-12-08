import React from "react";
import Cell from "../components/Cell";

interface MapProps {
    size?: number;
}

const Map: React.FC<MapProps> = ({ size = 100 }) => {
    const cells = [];

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            cells.push(<Cell key={`${x}-${y}`} x={x} y={y} />);
        }
    }

    return (
        <div
            style={{
                width: "100vw",
                height: "100vh",
                overflow: "auto",
                display: "grid",
                gridTemplateColumns: `repeat(${size}, 20px)`,
                gridTemplateRows: `repeat(${size}, 20px)`,
                backgroundColor: "#f0f0f0",
            }}
        >
            {cells}
        </div>
    );
};

export default Map;
