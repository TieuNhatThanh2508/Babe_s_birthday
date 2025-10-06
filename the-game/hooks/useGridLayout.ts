"use client";

import { useMemo } from 'react';
import { DESKTOP_CONFIG } from '@/config/desktopConfig';

export interface GridConfig {
  cellWidth: number;
  cellHeight: number;
  marginX: number;
  marginY: number;
  maxColumns: number;
  maxRows: number;
}

export interface GridPosition {
  row: number;
  column: number;
}

export interface PixelPosition {
  x: number;
  y: number;
}

export function useGridLayout(containerWidth: number = DESKTOP_CONFIG.GRID.CONTAINER_WIDTH, containerHeight: number = DESKTOP_CONFIG.GRID.CONTAINER_HEIGHT) {
  const gridConfig: GridConfig = useMemo(() => {
    // Tính chiều cao khả dụng cho icon (65vh từ trên xuống)
    const availableHeight = containerHeight * DESKTOP_CONFIG.GRID.ICON_AREA_HEIGHT;
    
    // Tính kích thước cell dựa trên số slot và margin
    const cellWidth = (containerWidth - 2 * DESKTOP_CONFIG.GRID.ICON_MARGIN) / DESKTOP_CONFIG.GRID.SLOTS_X;
    const cellHeight = (availableHeight - 2 * DESKTOP_CONFIG.GRID.ICON_MARGIN) / DESKTOP_CONFIG.GRID.SLOTS_Y;
    
    return {
      cellWidth,
      cellHeight,
      marginX: DESKTOP_CONFIG.GRID.ICON_MARGIN,
      marginY: DESKTOP_CONFIG.GRID.ICON_MARGIN,
      maxColumns: DESKTOP_CONFIG.GRID.SLOTS_X,
      maxRows: DESKTOP_CONFIG.GRID.SLOTS_Y
    };
  }, [containerWidth, containerHeight]);

  // Chuyển đổi từ pixel position sang grid position
  const pixelToGrid = (pixelPos: PixelPosition): GridPosition => {
    const column = Math.round((pixelPos.x - gridConfig.marginX) / gridConfig.cellWidth);
    const row = Math.round((pixelPos.y - gridConfig.marginY) / gridConfig.cellHeight);
    
    return {
      column: Math.max(0, Math.min(column, gridConfig.maxColumns - 1)),
      row: Math.max(0, Math.min(row, gridConfig.maxRows - 1))
    };
  };

  // Chuyển đổi từ grid position sang pixel position
  const gridToPixel = (gridPos: GridPosition): PixelPosition => {
    return {
      x: gridConfig.marginX + gridPos.column * gridConfig.cellWidth,
      y: gridConfig.marginY + gridPos.row * gridConfig.cellHeight
    };
  };

  // Tìm vị trí grid gần nhất cho một pixel position
  const snapToGrid = (pixelPos: PixelPosition): PixelPosition => {
    const gridPos = pixelToGrid(pixelPos);
    return gridToPixel(gridPos);
  };

  // Kiểm tra xem một vị trí có hợp lệ không
  const isValidPosition = (pixelPos: PixelPosition): boolean => {
    const gridPos = pixelToGrid(pixelPos);
    return gridPos.column >= 0 && 
           gridPos.column < gridConfig.maxColumns && 
           gridPos.row >= 0 && 
           gridPos.row < gridConfig.maxRows;
  };

  // Tìm vị trí trống gần nhất
  const findNearestEmptyPosition = (
    targetPos: PixelPosition, 
    occupiedPositions: PixelPosition[]
  ): PixelPosition => {
    const targetGrid = pixelToGrid(targetPos);
    
    // Kiểm tra vị trí hiện tại có trống không
    const currentPixel = gridToPixel(targetGrid);
    const isCurrentEmpty = !occupiedPositions.some(pos => 
      Math.abs(pos.x - currentPixel.x) < 10 && Math.abs(pos.y - currentPixel.y) < 10
    );
    
    if (isCurrentEmpty) {
      return currentPixel;
    }

    // Tìm vị trí trống gần nhất
    let bestPosition = currentPixel;
    let minDistance = Infinity;

    for (let row = 0; row < gridConfig.maxRows; row++) {
      for (let col = 0; col < gridConfig.maxColumns; col++) {
        const testPos = gridToPixel({ row, column: col });
        const isOccupied = occupiedPositions.some(pos => 
          Math.abs(pos.x - testPos.x) < 10 && Math.abs(pos.y - testPos.y) < 10
        );
        
        if (!isOccupied) {
          const distance = Math.sqrt(
            Math.pow(testPos.x - targetPos.x, 2) + Math.pow(testPos.y - targetPos.y, 2)
          );
          
          if (distance < minDistance) {
            minDistance = distance;
            bestPosition = testPos;
          }
        }
      }
    }

    return bestPosition;
  };

  return {
    gridConfig,
    pixelToGrid,
    gridToPixel,
    snapToGrid,
    isValidPosition,
    findNearestEmptyPosition
  };
}
