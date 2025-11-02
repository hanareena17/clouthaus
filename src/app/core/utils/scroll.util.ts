/**
 * Utility functions for scroll-related operations
 */
export class ScrollUtil {
  /**
   * Check if scroll position exceeds threshold
   */
  static shouldShowScrollTop(threshold: number = 300): boolean {
    return window.scrollY > threshold;
  }

  /**
   * Calculate scroll progress percentage
   */
  static getScrollProgress(): number {
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = window.scrollY;
    return windowHeight > 0 ? (scrolled / windowHeight) * 100 : 0;
  }

  /**
   * Smooth scroll to top
   */
  static scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  /**
   * Get current scroll position
   */
  static getScrollPosition(): number {
    return window.pageYOffset || document.documentElement.scrollTop;
  }
}

