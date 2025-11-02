/**
 * Utility functions for clipboard operations
 */
export class ClipboardUtil {
  /**
   * Copy text to clipboard
   * @param text Text to copy
   * @returns Promise that resolves when copy is successful, rejects on error
   */
  static async copyToClipboard(text: string): Promise<void> {
    if (!text) {
      throw new Error('Text cannot be empty');
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      throw new Error(`Failed to copy to clipboard: ${error}`);
    }
  }

  /**
   * Check if clipboard API is available
   */
  static isAvailable(): boolean {
    return !!navigator.clipboard && !!navigator.clipboard.writeText;
  }
}

