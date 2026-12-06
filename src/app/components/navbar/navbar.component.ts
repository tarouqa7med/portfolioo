import { Component, HostListener, inject } from '@angular/core';
import { ThemeService } from '../../services/theme/theme.service';

@Component({
        imports: [],
        selector: 'app-navbar',
        styleUrl: './navbar.component.scss',
        templateUrl: './navbar.component.html',
})
export class NavbarComponent {
        public themeService = inject(ThemeService);

        isNavbarHidden = false;
        private lastScrollTop = 0;
        private readonly scrollThreshold = 80;

        @HostListener('window:scroll', [])
        onWindowScroll(): void {
                const currentScroll = window.scrollY || document.documentElement.scrollTop;

                if (currentScroll < 0) return;

                if (currentScroll > this.lastScrollTop && currentScroll > this.scrollThreshold) {
                        this.isNavbarHidden = true;
                }
                else if (currentScroll < this.lastScrollTop) {
                        this.isNavbarHidden = false;
                }

                this.lastScrollTop = currentScroll;
        }
}