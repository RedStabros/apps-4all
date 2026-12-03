import React, { useRef, useState } from "react";
import { View, TouchableOpacity, PanResponder } from "react-native";
import { X, Maximize2, RotateCw } from "lucide-react-native";

interface DraggableOverlayProps {
  /** Normalized center X (0..1) inside the EXACT rendered photo rectangle */
  x: number;
  /** Normalized center Y (0..1) inside the EXACT rendered photo rectangle */
  y: number;
  /** Current scale multiplier (e.g. 0.5..2.6) */
  scale: number;
  /** Current rotation angle in degrees */
  rotation: number;
  minScale?: number;
  maxScale?: number;
  canvasWidth: number;
  canvasHeight: number;
  selected: boolean;
  onSelect: () => void;
  onGestureStart?: () => void;
  onMove: (nx: number, ny: number) => void;
  onScale: (nextScale: number) => void;
  onRotate: (nextDeg: number) => void;
  onDelete: () => void;
  children: React.ReactNode;
}

export function DraggableOverlay({
  x,
  y,
  scale,
  rotation,
  minScale = 0.45,
  maxScale = 2.8,
  canvasWidth,
  canvasHeight,
  selected,
  onSelect,
  onGestureStart,
  onMove,
  onScale,
  onRotate,
  onDelete,
  children,
}: DraggableOverlayProps) {
  const [boxSize, setBoxSize] = useState({ w: 80, h: 48 });

  const posRef = useRef({ x, y, scale, rotation, cw: canvasWidth, ch: canvasHeight, onGestureStart });
  posRef.current = { x, y, scale, rotation, cw: canvasWidth, ch: canvasHeight, onGestureStart };

  const startPosRef = useRef({ x: 0.5, y: 0.5 });
  const startScaleRef = useRef(1);
  const startRotRef = useRef(0);

  const dragResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        onSelect();
        posRef.current.onGestureStart?.();
        startPosRef.current = { x: posRef.current.x, y: posRef.current.y };
      },
      onPanResponderMove: (_, g) => {
        const cw = Math.max(1, posRef.current.cw);
        const ch = Math.max(1, posRef.current.ch);
        const nx = Math.max(0.04, Math.min(0.96, startPosRef.current.x + g.dx / cw));
        const ny = Math.max(0.04, Math.min(0.96, startPosRef.current.y + g.dy / ch));
        onMove(nx, ny);
      },
    })
  ).current;

  const resizeResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        onSelect();
        posRef.current.onGestureStart?.();
        startScaleRef.current = posRef.current.scale;
      },
      onPanResponderMove: (_, g) => {
        const delta = (g.dx + g.dy) / 110;
        const next = Math.max(minScale, Math.min(maxScale, startScaleRef.current + delta));
        onScale(Number(next.toFixed(2)));
      },
    })
  ).current;

  const rotateResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        onSelect();
        posRef.current.onGestureStart?.();
        startRotRef.current = posRef.current.rotation;
      },
      onPanResponderMove: (_, g) => {
        // Horizontal or vertical drag rotates smoothly (1px ≈ 1.4 deg)
        const next = Math.round(startRotRef.current + (g.dx - g.dy) * 1.35);
        // Normalize to -180..180
        const norm = ((((next + 180) % 360) + 360) % 360) - 180;
        onRotate(norm);
      },
    })
  ).current;

  const left = x * canvasWidth - boxSize.w / 2;
  const top = y * canvasHeight - boxSize.h / 2;

  return (
    <View
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (Math.abs(width - boxSize.w) > 1 || Math.abs(height - boxSize.h) > 1) {
          setBoxSize({ w: width, h: height });
        }
      }}
      style={{
        position: "absolute",
        left,
        top,
        zIndex: selected ? 30 : 15,
      }}
    >
      <View
        {...dragResponder.panHandlers}
        style={{
          padding: 6,
          borderWidth: selected ? 1.5 : 0,
          borderStyle: "dashed",
          borderColor: selected ? "#2DD4BF" : "transparent",
          borderRadius: 10,
          backgroundColor: selected ? "rgba(15, 118, 110, 0.14)" : "transparent",
          transform: [{ rotate: `${rotation}deg` }],
        }}
      >
        {children}
      </View>

      {selected && (
        <>
          {/* Top-right: 1-tap Delete (Red ×) */}
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{
              position: "absolute",
              top: -11,
              right: -11,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: "#EF4444",
              alignItems: "center",
              justifyContent: "center",
              elevation: 4,
            }}
          >
            <X size={13} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Bottom-left: Drag-to-Rotate Handle */}
          <View
            {...rotateResponder.panHandlers}
            style={{
              position: "absolute",
              bottom: -11,
              left: -11,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: "#D97706",
              borderWidth: 1.5,
              borderColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              elevation: 4,
            }}
          >
            <RotateCw size={11} color="#FFFFFF" />
          </View>

          {/* Bottom-right: Drag-to-Resize Handle */}
          <View
            {...resizeResponder.panHandlers}
            style={{
              position: "absolute",
              bottom: -11,
              right: -11,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: "#0F766E",
              borderWidth: 1.5,
              borderColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
              elevation: 4,
            }}
          >
            <Maximize2 size={11} color="#FFFFFF" />
          </View>
        </>
      )}
    </View>
  );
}
