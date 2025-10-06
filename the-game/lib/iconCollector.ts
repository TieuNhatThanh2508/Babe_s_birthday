// Icon Collector - Thu thập tất cả icon được sử dụng bởi các module
import { DESKTOP_CONFIG } from '@/config/desktopConfig';
import { MISCELLANEOUS_CONFIG } from '@/config/miscellaneousConfig';

export interface IconItem {
  id: string;
  name: string;
  path: string;
  module: string;
  category: string;
}

class IconCollector {
  private icons: IconItem[] = [];
  private customPaths: Record<string, string> = {};

  constructor() {
    this.collectIcons();
  }

  private collectIcons() {
    // Collect desktop icons only
    Object.entries(DESKTOP_CONFIG.ICON_CONFIGS).forEach(([key, config]) => {
      this.icons.push({
        id: `desktop-${config.key.toLowerCase()}`,
        name: config.label,
        path: config.path,
        module: 'desktop',
        category: 'system'
      });
    });

    // Note: Miscellaneous icons removed - only desktop icons are collected now
    // This ensures sticker collection only shows desktop icons for replacement
  }

  setCustomIconPaths(customPaths: Record<string, string>) {
    this.customPaths = customPaths;
    this.updateIconsWithCustomPaths();
  }

  private updateIconsWithCustomPaths() {
    this.icons.forEach(icon => {
      if (this.customPaths[icon.id]) {
        icon.path = this.customPaths[icon.id];
      }
    });
  }

  getAllIcons(): IconItem[] {
    return this.icons;
  }

  getIconsByModule(module: string): IconItem[] {
    return this.icons.filter(icon => icon.module === module);
  }

  getIconsByCategory(category: string): IconItem[] {
    return this.icons.filter(icon => icon.category === category);
  }

  getTotalCount(): number {
    return this.icons.length;
  }
}

export const iconCollector = new IconCollector();
