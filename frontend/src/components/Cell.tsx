import React from "react";

interface CellProps {
    x: number;
    y: number;
}

const Cell: React.FC<CellProps> = ({ x, y }) => {
    return (
        <div
            onClick={() => console.log(`Clicked cell: ${x}, ${y}`)}
            style={{
                width: 100,
                height: 100,
                border: "1px solid #ccc",
                boxSizing: "border-box",
            }}
        ></div>
    );
};

export default Cell;
