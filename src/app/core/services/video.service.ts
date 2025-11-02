import { Injectable } from '@angular/core';

/**
 * Service for handling video playback operations
 */
@Injectable({
  providedIn: 'root'
})
export class VideoService {
  private readonly MAX_PLAY_ATTEMPTS = 3;
  private readonly PLAY_DELAY = 500;
  private readonly RETRY_DELAY = 1000;

  /**
   * Check if URL is a video file
   */
  isVideoUrl(url?: string): boolean {
    if (!url) return false;
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
    const lowerUrl = url.toLowerCase();
    return videoExtensions.some(ext => lowerUrl.endsWith(ext));
  }

  /**
   * Configure video element for autoplay
   */
  configureVideoForAutoplay(video: HTMLVideoElement): void {
    video.muted = true;
    video.volume = 0;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', 'true');
    video.setAttribute('autoplay', 'true');
    video.setAttribute('loop', 'true');
    video.setAttribute('playsinline', 'true');
  }

  /**
   * Check if video is playing
   */
  isVideoPlaying(video: HTMLVideoElement): boolean {
    return !video.paused && !video.ended;
  }

  /**
   * Attempt to play video with retry logic
   */
  async playVideo(
    video: HTMLVideoElement,
    options: {
      maxAttempts?: number;
      onSuccess?: () => void;
      onError?: (error: Error) => void;
    } = {}
  ): Promise<void> {
    const { maxAttempts = this.MAX_PLAY_ATTEMPTS, onSuccess, onError } = options;
    
    if (this.isVideoPlaying(video)) {
      onSuccess?.();
      return;
    }

    this.configureVideoForAutoplay(video);

    try {
      await video.play();
      onSuccess?.();
    } catch (error) {
      const playError = error instanceof Error ? error : new Error('Video play failed');
      onError?.(playError);
    }
  }

  /**
   * Setup user interaction fallback for video autoplay
   */
  setupInteractionFallback(video: HTMLVideoElement, onPlay: () => void): void {
    const playOnInteraction = () => {
      if (video && video.paused) {
        this.configureVideoForAutoplay(video);
        video.play()
          .then(() => onPlay())
          .catch(() => {
            // Silent fail for user interaction fallback
          });
      }
    };

    document.addEventListener('click', playOnInteraction, { once: true });
    document.addEventListener('touchstart', playOnInteraction, { once: true });
  }
}

