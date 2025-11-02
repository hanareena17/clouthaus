import { Component, Input, OnInit, AfterViewInit, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { ProjectDetail } from '../../models/general';
import { APP_CONSTANTS } from '../../core/constants/app.constants';

@Component({
  selector: 'app-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
  standalone: false
})
export class ProjectDetailsComponent implements OnInit, AfterViewInit {
  @Input() items?: ProjectDetail[] | null;
  @ViewChildren('section') sections!: QueryList<ElementRef>;
  
  imageLoadedStates: { [key: number]: boolean } = {};

  ngOnInit() {
    if (this.items) {
      this.items.forEach((_, index) => {
        this.imageLoadedStates[index] = false;
      });
    }
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
  }

  onImageLoad(event: Event) {
    const img = event.target as HTMLImageElement;
    const sectionIndex = this.getSectionIndex(img);
    if (sectionIndex !== -1) {
      this.imageLoadedStates[sectionIndex] = true;
    }
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  private getSectionIndex(img: HTMLImageElement): number {
    const section = img.closest('.project-section');
    if (section) {
      const indexAttr = section.getAttribute('data-index');
      return indexAttr ? parseInt(indexAttr, 10) : -1;
    }
    return -1;
  }

  private setupScrollAnimations(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]) => {
        entries.forEach((entry: IntersectionObserverEntry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: APP_CONSTANTS.INTERSECTION_THRESHOLD,
        rootMargin: APP_CONSTANTS.INTERSECTION_ROOT_MARGIN
      }
    );

    this.sections.forEach((section: ElementRef) => {
      observer.observe(section.nativeElement);
    });
  }
}