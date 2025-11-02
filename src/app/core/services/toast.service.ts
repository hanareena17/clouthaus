import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ToastMessage {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
}

/**
 * Service for managing toast notifications
 */
@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private readonly DEFAULT_DURATION = 3000;
  private toastSubject = new BehaviorSubject<ToastMessage | null>(null);
  
  public toast$: Observable<ToastMessage | null> = this.toastSubject.asObservable();

  /**
   * Show toast notification
   */
  show(message: string, type: ToastMessage['type'] = 'success', duration: number = this.DEFAULT_DURATION): void {
    this.toastSubject.next({ message, type, duration });
    
    setTimeout(() => {
      this.hide();
    }, duration);
  }

  /**
   * Hide toast notification
   */
  hide(): void {
    this.toastSubject.next(null);
  }

  /**
   * Show success toast
   */
  success(message: string, duration?: number): void {
    this.show(message, 'success', duration);
  }

  /**
   * Show error toast
   */
  error(message: string, duration?: number): void {
    this.show(message, 'error', duration);
  }

  /**
   * Show info toast
   */
  info(message: string, duration?: number): void {
    this.show(message, 'info', duration);
  }
}

