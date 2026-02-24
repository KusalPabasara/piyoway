'use client';
import { motion } from 'framer-motion';

interface MapPoi {
    id: string;
    name: string;
    region: string;
    x: number;
    y: number;
}

interface SriLankaMapProps {
    pois: MapPoi[];
    activePoi: string | null;
    onPoiClick: (id: string) => void;
    onPoiHover: (id: string | null) => void;
}

// Approximate x,y positions (percentage of viewBox) for POI locations on Sri Lanka
const POI_COORDS: Record<string, { x: number; y: number }> = {
    'galle-fort': { x: 38, y: 88 },
    'sigiriya': { x: 55, y: 38 },
    'yala-park': { x: 62, y: 80 },
    'ella-train': { x: 52, y: 60 },
};

export const SriLankaMap = ({ pois, activePoi, onPoiClick, onPoiHover }: SriLankaMapProps) => {
    const getCoords = (poi: MapPoi) => POI_COORDS[poi.id] || { x: 50, y: 50 };

    return (
        <div className="relative w-full aspect-[3/4] max-w-[320px] mx-auto select-none">
            <svg
                viewBox="0 0 100 100"
                className="w-full h-full drop-shadow-lg"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Sri Lanka outline – simplified */}
                <path
                    d="
            M 42,5
            C 44,3  50,2  52,4
            Q 56,6  58,10
            C 60,14 62,16 64,18
            Q 68,22 70,28
            C 72,32 73,36 72,40
            Q 71,44 70,48
            C 69,52 68,56 67,60
            Q 66,64 65,68
            C 64,72 62,76 60,80
            Q 58,84 55,87
            C 52,90 48,93 45,94
            Q 42,95 40,93
            C 38,91 36,88 34,84
            Q 32,80 31,76
            C 30,72 29,68 28,64
            Q 27,60 28,56
            C 29,52 30,48 32,44
            Q 34,40 35,36
            C 36,32 37,28 38,24
            Q 39,20 40,16
            C 40,12 41,8  42,5
            Z
          "
                    className="fill-primary/10 stroke-primary/40"
                    strokeWidth="0.8"
                />

                {/* Coastline glow */}
                <path
                    d="
            M 42,5
            C 44,3  50,2  52,4
            Q 56,6  58,10
            C 60,14 62,16 64,18
            Q 68,22 70,28
            C 72,32 73,36 72,40
            Q 71,44 70,48
            C 69,52 68,56 67,60
            Q 66,64 65,68
            C 64,72 62,76 60,80
            Q 58,84 55,87
            C 52,90 48,93 45,94
            Q 42,95 40,93
            C 38,91 36,88 34,84
            Q 32,80 31,76
            C 30,72 29,68 28,64
            Q 27,60 28,56
            C 29,52 30,48 32,44
            Q 34,40 35,36
            C 36,32 37,28 38,24
            Q 39,20 40,16
            C 40,12 41,8  42,5
            Z
          "
                    fill="none"
                    className="stroke-primary/10"
                    strokeWidth="3"
                />

                {/* POI Markers */}
                {pois.map((poi) => {
                    const { x, y } = getCoords(poi);
                    const isActive = activePoi === poi.id;

                    return (
                        <g
                            key={poi.id}
                            className="cursor-pointer"
                            onClick={() => onPoiClick(poi.id)}
                            onMouseEnter={() => onPoiHover(poi.id)}
                            onMouseLeave={() => onPoiHover(null)}
                        >
                            {/* Pulse ring */}
                            {isActive && (
                                <circle cx={x} cy={y} r="4" className="fill-primary/20 animate-ping" />
                            )}

                            {/* Outer ring */}
                            <circle
                                cx={x} cy={y}
                                r={isActive ? "3.5" : "2.5"}
                                className={`transition-all duration-300 ${isActive
                                        ? 'fill-primary stroke-white'
                                        : 'fill-secondary/80 stroke-white'
                                    }`}
                                strokeWidth="0.8"
                            />

                            {/* Inner dot */}
                            <circle
                                cx={x} cy={y} r="1"
                                className="fill-white"
                            />

                            {/* Label */}
                            {isActive && (
                                <foreignObject
                                    x={x + 5} y={y - 6}
                                    width="40" height="14"
                                    className="overflow-visible"
                                >
                                    <div className="bg-neutral text-white text-[5px] font-bold px-1 py-0.5 rounded whitespace-nowrap shadow-md">
                                        {poi.name}
                                    </div>
                                </foreignObject>
                            )}
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};
