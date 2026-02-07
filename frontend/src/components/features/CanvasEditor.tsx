"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Rect, Group, Text } from 'react-konva';
import useImage from 'use-image';
import { useEditorStore } from '@/store/editor';
import { KonvaEventObject } from 'konva/lib/Node';

interface CanvasEditorProps {
    imageUrl: string;
    initialScale?: number;
    width?: number;
    height?: number;
}

type ViewMode = 'fit-width' | 'fit-height' | 'free';

const CanvasEditor: React.FC<CanvasEditorProps> = ({
    imageUrl,
    initialScale = 1,
    width = 800,
    height = 600
}) => {
    const [image] = useImage(imageUrl);
    const stageRef = useRef<any>(null);
    const [scale, setScale] = useState(initialScale);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [viewMode, setViewMode] = useState<ViewMode>('fit-width');
    const [showText, setShowText] = useState(true);
    const [showBalloons, setShowBalloons] = useState(true);
    const { detections } = useEditorStore();

    // Fit image based on view mode
    useEffect(() => {
        if (image && width && height) {
            let fitScale: number;
            let newX: number;
            let newY: number;

            if (viewMode === 'fit-width') {
                fitScale = (width / image.width) * 0.95;
                newX = (width - image.width * fitScale) / 2;
                newY = 0; // Top aligned for long images
            } else if (viewMode === 'fit-height') {
                fitScale = (height / image.height) * 0.95;
                newX = 0;
                newY = (height - image.height * fitScale) / 2;
            } else {
                // Free mode - fit to screen
                const scaleX = width / image.width;
                const scaleY = height / image.height;
                fitScale = Math.min(scaleX, scaleY) * 0.9;
                newX = (width - image.width * fitScale) / 2;
                newY = (height - image.height * fitScale) / 2;
            }

            setScale(fitScale);
            setPosition({ x: newX, y: newY });
        }
    }, [image, width, height, viewMode]);

    const handleWheel = (e: KonvaEventObject<WheelEvent>) => {
        e.evt.preventDefault();

        const scaleBy = 1.1;
        const stage = e.target.getStage();
        if (!stage) return;

        const oldScale = stage.scaleX();
        const pointer = stage.getPointerPosition();
        if (!pointer) return;

        const mousePointTo = {
            x: (pointer.x - stage.x()) / oldScale,
            y: (pointer.y - stage.y()) / oldScale,
        };

        const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;

        if (newScale < 0.1 || newScale > 10) return;

        setScale(newScale);

        const newPos = {
            x: pointer.x - mousePointTo.x * newScale,
            y: pointer.y - mousePointTo.y * newScale,
        };

        setPosition(newPos);
    };

    const handleDragEnd = (e: KonvaEventObject<DragEvent>) => {
        setPosition({
            x: e.target.x(),
            y: e.target.y(),
        });
    };

    if (!image) {
        return <div className="w-full h-full flex items-center justify-center text-slate-500">Loading image...</div>;
    }

    return (
        <div className="relative w-full h-full bg-slate-950">
            {/* Controls Panel */}
            <div className="absolute top-4 left-4 z-10 flex gap-2">
                {/* View Mode Buttons */}
                <div className="glass-card p-2 rounded-lg flex gap-1">
                    <button
                        onClick={() => setViewMode('fit-width')}
                        className={`px-3 py-1.5 text-xs rounded transition-all ${viewMode === 'fit-width'
                                ? 'bg-purple-500 text-white'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                            }`}
                    >
                        Fit Width
                    </button>
                    <button
                        onClick={() => setViewMode('fit-height')}
                        className={`px-3 py-1.5 text-xs rounded transition-all ${viewMode === 'fit-height'
                                ? 'bg-purple-500 text-white'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                            }`}
                    >
                        Fit Height
                    </button>
                    <button
                        onClick={() => setViewMode('free')}
                        className={`px-3 py-1.5 text-xs rounded transition-all ${viewMode === 'free'
                                ? 'bg-purple-500 text-white'
                                : 'bg-white/5 text-slate-400 hover:bg-white/10'
                            }`}
                    >
                        Free
                    </button>
                </div>

                {/* Detection Toggle */}
                <div className="glass-card p-2 rounded-lg flex gap-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={showText}
                            onChange={(e) => setShowText(e.target.checked)}
                            className="w-3.5 h-3.5 rounded"
                        />
                        <span className="text-xs text-red-400">Text</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={showBalloons}
                            onChange={(e) => setShowBalloons(e.target.checked)}
                            className="w-3.5 h-3.5 rounded"
                        />
                        <span className="text-xs text-blue-400">Balloons</span>
                    </label>
                </div>
            </div>

            {/* Canvas */}
            <Stage
                width={width}
                height={height}
                onWheel={handleWheel}
                scaleX={scale}
                scaleY={scale}
                x={position.x}
                y={position.y}
                draggable
                onDragEnd={handleDragEnd}
                ref={stageRef}
                className="cursor-move"
            >
                <Layer>
                    <KonvaImage image={image} />

                    {/* Overlay Layer for Detections */}
                    <Group>
                        {detections
                            .filter(det =>
                                (det.class === 'text' && showText) ||
                                (det.class === 'balloon' && showBalloons)
                            )
                            .map((det) => {
                                const isText = det.class === 'text';
                                const color = isText ? '#ff0000' : '#00bfff'; // Red for text, Blue for balloons

                                return (
                                    <Group key={det.id}>
                                        <Rect
                                            x={det.bbox[0]}
                                            y={det.bbox[1]}
                                            width={det.bbox[2] - det.bbox[0]}
                                            height={det.bbox[3] - det.bbox[1]}
                                            stroke={color}
                                            strokeWidth={2 / scale}
                                            dash={[5 / scale, 5 / scale]}
                                        />
                                        <Text
                                            x={det.bbox[0]}
                                            y={det.bbox[1] - (20 / scale)}
                                            text={`${det.class} ${(det.confidence * 100).toFixed(0)}%`}
                                            fontSize={14 / scale}
                                            fill={color}
                                        />
                                    </Group>
                                );
                            })}
                    </Group>
                </Layer>
            </Stage>
        </div>
    );
};

export default CanvasEditor;
