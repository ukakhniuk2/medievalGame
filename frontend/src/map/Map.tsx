import { useState } from "react";
import MapCanvas from "../map/MapCanvas";

const MapPage = () => {
    const [selected, setSelected] = useState<{ x: number; y: number } | null>(null);

    return (
        <div>
            <MapCanvas onSelect={setSelected} />

            {selected && (
                <div
                    style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        padding: 10,
                        background: "white",
                        borderRadius: 8,
                        boxShadow: "0 0 10px rgba(0,0,0,0.2)",
                    }}
                >
                    <b>Cell:</b> {selected.x}, {selected.y}
                </div>
            )}
        </div>
    );
};

export default MapPage;
