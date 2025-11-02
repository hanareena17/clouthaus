import { Component, Input, ViewChild, ElementRef, OnInit, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { GeneralContent } from '../../models/general';
import { VideoService } from '../../core/services/video.service';
import { APP_CONSTANTS } from '../../core/constants/app.constants';


@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
  standalone: false
})
export class HeroComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() content?: GeneralContent;
  @ViewChild('videoElement', { static: false }) videoElement?: ElementRef<HTMLVideoElement>;
  
  videoError = false;
  
  private videoPlaying = false;
  private videoLoaded = false;
  private playAttempts = 0;

  constructor(private videoService: VideoService) {}

  isVideo(url?: string): boolean {
    return this.videoService.isVideoUrl(url);
  }

  ngOnInit(): void {
 
  }

  ngAfterViewInit(): void {
    if (this.shouldInitializeVideo()) {
      setTimeout(() => {
        if (!this.videoPlaying) {
          this.playVideo();
        }
      }, APP_CONSTANTS.VIDEO_PLAY_DELAY);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['content']) {
      this.resetVideoState();
      
      if (!changes['content'].firstChange && this.shouldInitializeVideo()) {
        setTimeout(() => {
          if (!this.videoPlaying) {
            this.playVideo();
          }
        }, APP_CONSTANTS.TRANSITION_DURATION);
      }
    }
  }

  onVideoLoaded(): void {
    this.videoLoaded = true;
  }

  onVideoPlaying(): void {
    this.videoPlaying = true;
    this.videoLoaded = true;
  }

  onVideoError(event: Event): void {
    const video = event.target as HTMLVideoElement;
    const error = video.error;
    
    if (!error) {
      this.showVideoFallback(video);
      return;
    }

    if (error.code === 4 || error.code === 2) {
      this.showVideoFallback(video);
      return;
    }
    
    this.retryVideoLoad(video);
  }

  private showVideoFallback(video: HTMLVideoElement): void {
    this.videoError = true;
    video.style.display = 'none';
  }

  private retryVideoLoad(video: HTMLVideoElement): void {
    setTimeout(() => {
      video.load();
      setTimeout(() => {
        if (video.error?.code === 4) {
          this.showVideoFallback(video);
        } else {
          this.playVideo();
        }
      }, APP_CONSTANTS.TRANSITION_DURATION);
    }, APP_CONSTANTS.VIDEO_RETRY_DELAY);
  }

  playVideo(): void {
    if (this.shouldSkipPlayback()) {
      return;
    }
    
    this.playAttempts++;
    
    setTimeout(() => {
      const video = this.getVideoElement();
      if (!video) {
        return;
      }

      if (this.videoService.isVideoPlaying(video)) {
        this.videoPlaying = true;
        return;
      }
      
      this.initializeVideoElement(video);
      
      if (video.readyState >= 3) {
        this.forcePlayVideo(video);
      } else {
        this.setupVideoEventListeners(video);
      }
    }, 100);
  }

  private shouldSkipPlayback(): boolean {
    return this.playAttempts >= APP_CONSTANTS.VIDEO_MAX_PLAY_ATTEMPTS || this.videoPlaying;
  }

  private getVideoElement(): HTMLVideoElement | null {
    return this.videoElement?.nativeElement || 
           (document.querySelector('.hero-video') as HTMLVideoElement);
  }

  private initializeVideoElement(video: HTMLVideoElement): void {
    if (!this.videoLoaded && video.readyState === 0) {
      video.load();
    }
    this.videoService.configureVideoForAutoplay(video);
  }

  private setupVideoEventListeners(video: HTMLVideoElement): void {
    if (this.videoLoaded) return;

    video.addEventListener('canplaythrough', () => {
      if (!this.videoPlaying) {
        this.forcePlayVideo(video);
      }
    }, { once: true });
    
    video.addEventListener('canplay', () => {
      if (!this.videoPlaying && video.readyState >= 3) {
        this.forcePlayVideo(video);
      }
    }, { once: true });
  }

  private forcePlayVideo(video: HTMLVideoElement): void {
    if (this.videoService.isVideoPlaying(video)) {
      this.videoPlaying = true;
      return;
    }
    
    this.videoService.playVideo(video, {
      maxAttempts: APP_CONSTANTS.VIDEO_MAX_PLAY_ATTEMPTS,
      onSuccess: () => {
        this.videoPlaying = true;
        this.videoLoaded = true;
      },
      onError: () => {
        if (this.playAttempts < APP_CONSTANTS.VIDEO_MAX_PLAY_ATTEMPTS) {
          this.retryPlayVideo(video);
        } else {
          this.videoService.setupInteractionFallback(video, () => {
            this.videoPlaying = true;
          });
        }
      }
    });
  }

  private retryPlayVideo(video: HTMLVideoElement): void {
    setTimeout(() => {
      this.videoService.playVideo(video, {
        onSuccess: () => {
          this.videoPlaying = true;
          this.videoLoaded = true;
        },
        onError: () => {
          this.videoService.setupInteractionFallback(video, () => {
            this.videoPlaying = true;
          });
        }
      });
    }, APP_CONSTANTS.TRANSITION_DURATION);
  }

  private shouldInitializeVideo(): boolean {
    return !!(this.content?.logo && this.isVideo(this.content.logo));
  }

  private resetVideoState(): void {
    this.videoPlaying = false;
    this.videoLoaded = false;
    this.playAttempts = 0;
    this.videoError = false;
  }
}