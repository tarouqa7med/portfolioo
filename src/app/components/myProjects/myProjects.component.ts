import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';

interface ApiProject {
  projectName: string;
  image: string;
}

interface CardSwapItem {
  title: string;
  image: string;
  alt: string;
}

interface CardSwapOptions {
  items: CardSwapItem[];
  delay: number;
  cardDistance: number;
  verticalDistance: number;
  depth: number;
  skewAmount: number;
  cardRadius: number;
  bounce: number;
  hoverSpread: number;
  theme: 'dark' | 'light';
  onCardClick: (index: number) => void;
  onChange: (frontIndex: number) => void;
}

interface CardSwapController {
  next(): void;
  prev(): void;
  setTheme(theme: 'dark' | 'light'): void;
  destroy(): void;
}

interface CardSwapConstructor {
  new (target: HTMLElement, options: CardSwapOptions): CardSwapController;
}

declare global {
  interface Window {
    CardSwap?: CardSwapConstructor;
  }
}

@Component({
  imports: [],
  selector: 'app-myProjects',
  styleUrl: './myProjects.component.scss',
  templateUrl: './myProjects.component.html',
})
export class MyProjectsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('cardSwapRoot', { static: true })
  private cardSwapRoot!: ElementRef<HTMLDivElement>;

  private projects: CardSwapItem[] = [];

  activeIndex = 0;
  theme: 'dark' | 'light' = 'dark';

  private cardSwap?: CardSwapController;
  private destroyed = false;
  private projectsSubscription?: Subscription;

  constructor(private readonly http: HttpClient) {}

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;

    this.projectsSubscription = this.http
      .get<ApiProject[]>('https://tarouqa7med.github.io/portfolioo/api/api.json')
      .subscribe({
        next: (projects) => {
          if (projects.length === 0) {
            console.error('The projects API returned an empty list.');
            return;
          }

          this.projects = projects.map((project) => ({
            title: project.projectName,
            image: project.image,
            alt: `${project.projectName} project preview`,
          }));

          void this.initializeCardSwap().catch((error: unknown) => {
            console.error('Failed to initialize the CardSwap component.', error);
          });
        },
        error: (error: unknown) => {
          console.error('Failed to fetch projects from the API.', error);
        },
      });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.projectsSubscription?.unsubscribe();
    this.cardSwap?.destroy();
  }

  nextProject(): void {
    this.cardSwap?.next();
  }

  previousProject(): void {
    this.cardSwap?.prev();
  }

  toggleTheme(): void {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    this.cardSwap?.setTheme(this.theme);
  }

  private async initializeCardSwap(): Promise<void> {
    await Promise.all([this.loadCardSwapStyles(), this.loadCardSwapScript()]);
    if (this.destroyed) return;

    const CardSwap = window.CardSwap;
    if (!CardSwap) {
      throw new Error('The CardSwap script loaded without exposing its constructor.');
    }

    this.cardSwap = new CardSwap(this.cardSwapRoot.nativeElement, {
      items: this.projects,
      delay: 4000,
      cardDistance: 90,
      verticalDistance: 76,
      depth: 200,
      skewAmount: 5,
      cardRadius: 25,
      bounce: 0.8,
      hoverSpread: 0.18,
      theme: this.theme,
      onCardClick: (index) => {
        this.activeIndex = index;
      },
      onChange: (frontIndex) => {
        this.activeIndex = frontIndex;
      },
    });
  }

  private loadCardSwapScript(): Promise<void> {
    if (window.CardSwap) return Promise.resolve();

    const src = new URL('card-swap/card-swap.js', document.baseURI).href;
    const existingScript = Array.from(document.scripts).find((script) => script.src === src);
    if (existingScript) {
      return new Promise((resolve, reject) => {
        existingScript.addEventListener('load', () => resolve(), { once: true });
        existingScript.addEventListener(
          'error',
          () => reject(new Error(`Unable to load ${src}.`)),
          { once: true },
        );
      });
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Unable to load ${src}.`));
      document.head.appendChild(script);
    });
  }

  private loadCardSwapStyles(): Promise<void> {
    const href = new URL('card-swap/card-swap.css', document.baseURI).href;
    const existingLink = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
      .find((link) => link.href === href);
    if (existingLink?.sheet) return Promise.resolve();

    return new Promise((resolve, reject) => {
      const link = existingLink ?? document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.onload = () => resolve();
      link.onerror = () => reject(new Error(`Unable to load ${href}.`));
      if (!existingLink) document.head.appendChild(link);
    });
  }
}
