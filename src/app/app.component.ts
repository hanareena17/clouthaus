import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { GeneralService } from './services/general.service';
import { ToastService } from './core/services/toast.service';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { GeneralJson } from './models/general';
import { APP_CONSTANTS } from './core/constants/app.constants';
import { ScrollUtil } from './core/utils/scroll.util';
import { ClipboardUtil } from './core/utils/clipboard.util';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit, OnDestroy {
  general$!: Observable<GeneralJson>;
  currentYear = new Date().getFullYear();
  showScrollTop = false;
  loadingProgress = 0;
  scrollProgress = 0;
  showToast = false;
  toastMessage = '';
  
  private cachedData: GeneralJson | null = null;
  private loadingInterval?: ReturnType<typeof setInterval>;
  private toastSubscription?: Subscription;

  constructor(
    private generalService: GeneralService,
    private toastService: ToastService
  ) {
    this.initializeDataStream();
    this.subscribeToToast();
  }

  private initializeDataStream(): void {
    this.general$ = this.generalService.general$.pipe(
      map((data: GeneralJson) => {
        if (data?.response !== 'ERROR' && data?.content) {
          this.cachedData = data;
          return data;
        }
        return this.cachedData || data;
      })
    );
  }

  private subscribeToToast(): void {
    this.toastSubscription = this.toastService.toast$.subscribe(toast => {
      this.showToast = !!toast;
      this.toastMessage = toast?.message || '';
    });
  }

  ngOnInit(): void {
    this.initializeScrollPosition();
    this.simulateLoadingProgress();
    this.initParallax();
  }

  private initializeScrollPosition(): void {
    this.showScrollTop = ScrollUtil.shouldShowScrollTop(APP_CONSTANTS.SCROLL_TO_TOP_THRESHOLD);
    this.scrollProgress = ScrollUtil.getScrollProgress();
  }
  
  private simulateLoadingProgress(): void {
    this.loadingInterval = setInterval(() => {
      this.loadingProgress += Math.random() * APP_CONSTANTS.LOADING_PROGRESS_INCREMENT;
      if (this.loadingProgress >= 100) {
        this.loadingProgress = 100;
        this.clearLoadingInterval();
        setTimeout(() => {
          this.loadingProgress = 0;
        }, APP_CONSTANTS.TOAST_DURATION);
      }
    }, APP_CONSTANTS.LOADING_PROGRESS_INTERVAL);
  }

  private clearLoadingInterval(): void {
    if (this.loadingInterval) {
      clearInterval(this.loadingInterval);
      this.loadingInterval = undefined;
    }
  }
  
  private initParallax(): void {
    window.addEventListener('scroll', this.handleParallax, { passive: true });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateScrollState();
  }

  private updateScrollState(): void {
    this.showScrollTop = ScrollUtil.shouldShowScrollTop(APP_CONSTANTS.SCROLL_TO_TOP_THRESHOLD);
    this.scrollProgress = ScrollUtil.getScrollProgress();
  }
  
  async copyToClipboard(text: string, type: string): Promise<void> {
    try {
      await ClipboardUtil.copyToClipboard(text);
      this.toastService.success(`${type} copied to clipboard!`);
    } catch (error) {
      this.toastService.error(APP_CONSTANTS.ERRORS.COPY_FAILED);
    }
  }

  scrollToTop(): void {
    ScrollUtil.scrollToTop();
  }

  reloadPage(): void {
    window.location.reload();
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  private cleanup(): void {
    this.clearLoadingInterval();
    window.removeEventListener('scroll', this.handleParallax);
    this.toastSubscription?.unsubscribe();
  }
  
  private handleParallax = (): void => {
    const scrolled = ScrollUtil.getScrollPosition();
    const hero = document.querySelector('.hero-video-container') as HTMLElement;
    if (hero) {
      hero.style.transform = `translateY(${scrolled * APP_CONSTANTS.PARALLAX_MULTIPLIER}px)`;
    }
  }
}