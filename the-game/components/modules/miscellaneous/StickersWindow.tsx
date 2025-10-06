"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { MISCELLANEOUS_CONFIG } from '@/config';
import { iconCollector, IconItem } from '@/lib/iconCollector';
import { useGameContext } from '@/context/GameProvider';
import { IconCloud } from "@/components/magicui/icon-cloud";

interface StickersWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function StickersWindow({ win, onBeforeClose }: StickersWindowProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [isReplaceMode, setIsReplaceMode] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<IconItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { updateModuleIcon, customIconPaths } = useGameContext();
  
  // Update iconCollector with custom paths
  useEffect(() => {
    iconCollector.setCustomIconPaths(customIconPaths);
  }, [customIconPaths]);
  
  // Force re-render when custom paths change
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [customIconPaths]);
  
  const allIcons = iconCollector.getAllIcons(); // Now only contains desktop icons
  
  // Create icon cloud images array - All 80 desktop icons
  const baseIconCloudImages = useMemo(() => [
    // Bin icons (8)
    ...Array.from({ length: 8 }, (_, i) => `/icons/desktop/bin_${i + 1}.png`),
    // Book icons (4)
    ...Array.from({ length: 4 }, (_, i) => `/icons/desktop/book_${i + 1}.png`),
    // Box icons (8)
    ...Array.from({ length: 8 }, (_, i) => `/icons/desktop/box_${i + 1}.png`),
    // Cat icons (20)
    ...Array.from({ length: 20 }, (_, i) => `/icons/desktop/cat_${i + 1}.png`),
    // File icons (12)
    ...Array.from({ length: 12 }, (_, i) => `/icons/desktop/file_${i + 1}.png`),
    // Globe icons (8)
    ...Array.from({ length: 8 }, (_, i) => `/icons/desktop/globe_${i + 1}.png`),
    // Note icons (12)
    ...Array.from({ length: 12 }, (_, i) => `/icons/desktop/note_${i + 1}.png`),
    // Plant icons (8)
    ...Array.from({ length: 8 }, (_, i) => `/icons/desktop/plant_${i + 1}.png`)
  ], []);

  // State for managing icon positions in cloud
  const [iconCloudImages, setIconCloudImages] = useState(baseIconCloudImages);
  
  // Handle click on icon cloud icons
  const handleIconCloudClick = (iconIndex: number) => {
    const imagePath = iconCloudImages[iconIndex];
    const icon = allIcons.find(icon => icon.path === imagePath);
    
    if (icon) {
      // Just center the icon, don't activate replace mode
      console.log('Centered icon:', icon.name);
    }
  };

  // Handle double click on icon cloud icons
  const handleIconCloudDoubleClick = (iconIndex: number) => {
    console.log('Double click detected on icon index:', iconIndex);
    const imagePath = iconCloudImages[iconIndex];
    console.log('Looking for icon with path:', imagePath);
    console.log('Available icons:', allIcons.map(i => ({ name: i.name, path: i.path })));
    
    // Try exact match first
    let icon = allIcons.find(icon => icon.path === imagePath);
    
    // If not found, try to find by filename
    if (!icon) {
      const filename = imagePath.split('/').pop();
      if (filename) {
        icon = allIcons.find(icon => icon.path.includes(filename));
      }
    }
    
    if (icon) {
      setIsReplaceMode(true);
      setSelectedIcon(icon);
      console.log('Replace mode activated for:', icon.name);
    } else {
      console.log('Icon not found for path:', imagePath);
      // Create a temporary icon object for the cloud image
      const tempIcon = {
        id: `cloud-${iconIndex}`,
        name: `Cloud Icon ${iconIndex + 1}`,
        path: imagePath,
        module: 'cloud',
        category: 'cloud'
      };
      setIsReplaceMode(true);
      setSelectedIcon(tempIcon);
      console.log('Replace mode activated for cloud icon:', tempIcon.name);
    }
  };

  // Handle click on left side icons to replace
  const handleLeftIconClick = (targetIcon: IconItem) => {
    if (!isReplaceMode || !selectedIcon) return;
    
    console.log('Before replacement:', {
      targetIcon: targetIcon.name,
      targetId: targetIcon.id,
      selectedIcon: selectedIcon.name,
      selectedPath: selectedIcon.path
    });
    
    // Update the target icon with selected icon's path
    // Use the correct ID format based on module
    let updateId = targetIcon.id;
    if (targetIcon.module === 'desktop') {
      updateId = `desktop-${targetIcon.id.replace('desktop-', '').toLowerCase()}`;
    } else if (targetIcon.module === 'miscellaneous') {
      updateId = `misc-${targetIcon.id.replace('misc-', '').toLowerCase()}`;
    }
    
    // Find the selected icon's current position in iconCloudImages
    const selectedIconIndex = iconCloudImages.findIndex(path => path === selectedIcon.path);
    
    // Update the target icon with selected icon's path
    updateModuleIcon(updateId, selectedIcon.path);
    
    // If the selected icon is from iconCloudImages, swap it with the target icon's original path
    if (selectedIconIndex !== -1) {
      // Find the target icon's original path in iconCloudImages
      const targetIconIndex = iconCloudImages.findIndex(path => path === targetIcon.path);
      
      if (targetIconIndex !== -1) {
        // Swap the icons in the cloud
        const newIconCloudImages = [...iconCloudImages];
        newIconCloudImages[selectedIconIndex] = targetIcon.path;
        newIconCloudImages[targetIconIndex] = selectedIcon.path;
        
        // Update the iconCloudImages state
        setIconCloudImages(newIconCloudImages);
      }
    } else if (selectedIcon.module === 'cloud') {
      // If selected icon is from cloud but not in iconCloudImages, just replace the target
      console.log('Selected icon is from cloud, replacing target icon');
    }
    
    // Exit replace mode
    setIsReplaceMode(false);
    setSelectedIcon(null);
    
    console.log(`Replaced ${targetIcon.name} (${updateId}) with ${selectedIcon.name}`);
  };

  // Debug: Log all icons (reduced logging for performance)
  // console.log('All icons:', allIcons);
  // console.log('Total icons:', allIcons.length);
  // console.log('Circular galleries:', circularGalleries.length);
  // console.log('Replace mode:', isReplaceMode);
  // console.log('Selected icon:', selectedIcon?.name);

  // Calculate responsive grid columns based on container width
  const columnsPerRow = useMemo(() => {
    const iconWidth = parseInt(MISCELLANEOUS_CONFIG.STICKER.RESPONSIVE.ICON_ITEM_WIDTH.toString().replace('px', ''));
    const gap = 8; // Gap between columns
    const maxIconsPerColumn = 5; // Max 5 icons per column
    
    // Calculate how many columns can fit
    const availableWidth = containerWidth - 30; // Account for padding
    const maxColumnsBySpace = Math.floor(availableWidth / (iconWidth + gap));
    
    // Calculate how many columns we need for all icons
    const totalIcons = allIcons.length;
    const requiredColumns = Math.ceil(totalIcons / maxIconsPerColumn);
    
    // Use the smaller of: available space or required columns
    const columns = Math.min(maxColumnsBySpace, requiredColumns);
    
    // Reduced logging for performance
    // console.log('Container width:', containerWidth);
    // console.log('Available width:', availableWidth);
    // console.log('Icon width:', iconWidth);
    // console.log('Gap:', gap);
    // console.log('Max columns by space:', maxColumnsBySpace);
    // console.log('Required columns by icons:', requiredColumns);
    // console.log('Final columns:', columns);
    
    return Math.max(columns, 1);
  }, [containerWidth, allIcons.length]);

  // Update container width on resize
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const renderIconGrid = () => {
    const maxIconsPerColumn = 5;
    const visibleIcons = allIcons;
    
    // Debug: Log visible icons (reduced for performance)
    // console.log('All icons count:', allIcons.length);
    // console.log('Columns per row:', columnsPerRow);
    // console.log('Max icons per column:', maxIconsPerColumn);
    // console.log('Visible icons:', visibleIcons.length);
    // console.log('All icons:', allIcons.map(i => i.name));
    
    return (
        <div key={refreshKey} style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columnsPerRow}, 1fr)`,
          gap: '8px',
          width: '100%',
          height: '100%'
        }}>
          {visibleIcons.map((icon, index) => {
          const colIndex = Math.floor(index / maxIconsPerColumn);
          const rowIndex = index % maxIconsPerColumn;
          
          // Reduced logging for performance
          // console.log(`Icon ${index} (${icon.name}): col=${colIndex}, row=${rowIndex}`);
          
          return (
            <div key={icon.id} style={{
              width: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.WIDTH,
              height: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.HEIGHT,
              backgroundColor: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.BACKGROUND_COLOR,
              borderRadius: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.BORDER_RADIUS,
              padding: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.PADDING,
              border: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.BORDER,
              cursor: isReplaceMode ? 'pointer' : MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.CURSOR,
              transition: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.TRANSITION,
              display: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.DISPLAY,
              flexDirection: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.FLEX_DIRECTION,
              alignItems: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.ALIGN_ITEMS,
              justifyContent: MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.JUSTIFY_CONTENT,
              position: 'relative',
              gridColumn: colIndex + 1,
              gridRow: rowIndex + 1,
              animation: isReplaceMode ? 'pulse 1s ease-in-out infinite, bounce 2s ease-in-out infinite' : 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = MISCELLANEOUS_CONFIG.STICKER.ICON_HOVER.BACKGROUND_COLOR;
              e.currentTarget.style.transform = MISCELLANEOUS_CONFIG.STICKER.ICON_HOVER.TRANSFORM;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = MISCELLANEOUS_CONFIG.STICKER.ICON_ITEM.BACKGROUND_COLOR;
              e.currentTarget.style.transform = 'scale(1)';
            }}
            onClick={() => handleLeftIconClick(icon)}
            >
              <img 
                src={icon.path} 
                alt={icon.name}
                style={{
                  width: MISCELLANEOUS_CONFIG.STICKER.ICON_IMAGE.WIDTH,
                  height: MISCELLANEOUS_CONFIG.STICKER.ICON_IMAGE.HEIGHT,
                  objectFit: MISCELLANEOUS_CONFIG.STICKER.ICON_IMAGE.OBJECT_FIT
                }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div style={{
                fontSize: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.FONT_SIZE,
                color: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.COLOR,
                textAlign: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.TEXT_ALIGN,
                marginTop: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.MARGIN_TOP,
                lineHeight: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.LINE_HEIGHT,
                maxWidth: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.MAX_WIDTH,
                overflow: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.OVERFLOW,
                textOverflow: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.TEXT_OVERFLOW,
                whiteSpace: MISCELLANEOUS_CONFIG.STICKER.ICON_LABEL.WHITE_SPACE
              }}>
                {icon.name}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{
      display: 'flex',
      height: '100%',
      width: '100%',
      backgroundColor: '#FFF8E1',
    }}>
      {/* Left side - 1/3 */}
      <div 
        ref={containerRef}
        style={{
          width: MISCELLANEOUS_CONFIG.STICKER.CONTAINER.WIDTH,
          height: '100%',
          padding: MISCELLANEOUS_CONFIG.STICKER.CONTAINER.PADDING,
          display: 'flex',
          flexDirection: 'column',
          borderRight: MISCELLANEOUS_CONFIG.STICKER.CONTAINER.BORDER_RIGHT,
          backgroundColor: MISCELLANEOUS_CONFIG.STICKER.CONTAINER.BACKGROUND_COLOR,
          overflow: 'hidden' // No scrollbar
        }}
      >
        <div style={{
          fontSize: MISCELLANEOUS_CONFIG.STICKER.TITLE.FONT_SIZE,
          fontWeight: MISCELLANEOUS_CONFIG.STICKER.TITLE.FONT_WEIGHT,
          color: MISCELLANEOUS_CONFIG.STICKER.TITLE.COLOR,
          marginBottom: MISCELLANEOUS_CONFIG.STICKER.TITLE.MARGIN_BOTTOM,
          textAlign: MISCELLANEOUS_CONFIG.STICKER.TITLE.TEXT_ALIGN
        }}>
          Desktop Icons Collection
        </div>
        
        <div style={{
          flex: 1,
          overflow: 'hidden' // No scrollbar
        }}>
          {renderIconGrid()}
        </div>
        
        <div style={{
          fontSize: MISCELLANEOUS_CONFIG.STICKER.COUNTER.FONT_SIZE,
          color: MISCELLANEOUS_CONFIG.STICKER.COUNTER.COLOR,
          textAlign: MISCELLANEOUS_CONFIG.STICKER.COUNTER.TEXT_ALIGN,
          marginTop: MISCELLANEOUS_CONFIG.STICKER.COUNTER.MARGIN_TOP,
          padding: MISCELLANEOUS_CONFIG.STICKER.COUNTER.PADDING,
          backgroundColor: MISCELLANEOUS_CONFIG.STICKER.COUNTER.BACKGROUND_COLOR,
          borderRadius: MISCELLANEOUS_CONFIG.STICKER.COUNTER.BORDER_RADIUS
        }}>
          {allIcons.length} desktop icons
        </div>
      </div>

      {/* Right side - 2/3 */}
      <div style={{
        width: '66.67%',
        height: '100%',
        backgroundColor: 'transparent',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center', // Center horizontally
        justifyContent: 'center', // Center vertically
        gap: '10px',
        padding: '10px'
      }}>
        <div style={{ 
          height: '80%',
          width: '90%',
          position: 'relative',
          backgroundColor: 'transparent',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="relative flex size-full items-center justify-center overflow-hidden">
            <IconCloud 
              images={iconCloudImages}
              onIconClick={handleIconCloudClick}
              onIconDoubleClick={handleIconCloudDoubleClick}
            />
          </div>
          
          {/* Subtitle instruction */}
          <div style={{
            fontSize: '10px',
            color: '#666',
            fontStyle: 'italic',
            textAlign: 'center',
            marginTop: '10px',
            padding: '0 20px',
            lineHeight: '1.4'
          }}>
            Chọn 1 icon bất kì để thay thế các icon đang được sử dụng nhé XD
          </div>
        </div>
      </div>
      
    </div>
  );
}
