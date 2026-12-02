import { Component, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
        imports: [NavbarComponent],
        selector: 'app-header',
        styleUrl: './header.component.scss',
        templateUrl: './header.component.html',
})
export class HeaderComponent implements AfterViewInit {

        constructor(@Inject(PLATFORM_ID) private platformId: object) { }

        ngAfterViewInit(): void {
                if (isPlatformBrowser(this.platformId)) {
                        this.loadScripts();
                }
        }

        private loadScripts(): void {
                const jquery = document.createElement('script');
                jquery.src = 'animated-headline/js/jquery-2.1.1.js';

                jquery.onload = () => {
                        const plugin = document.createElement('script');
                        plugin.src = 'animated-headline/js/main.js';
                        document.body.appendChild(plugin);
                };
                document.body.appendChild(jquery);
        }
}