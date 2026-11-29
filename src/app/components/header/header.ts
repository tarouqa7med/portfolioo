import { Component, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Navbar } from '../navbar/navbar';

@Component({
        imports: [Navbar],
        selector: 'app-header',
        styleUrl: './header.scss',
        templateUrl: './header.html',
})
export class Header implements AfterViewInit {

        constructor(@Inject(PLATFORM_ID) private platformId: object) { }

        ngAfterViewInit(): void {
                if (isPlatformBrowser(this.platformId)) {
                        this.loadScripts();
                }
        }

        private loadScripts(): void {
                const jquery = document.createElement('script');
                jquery.src = './../../../../public/jquery@2.1.1/dist/jquery.min.js';

                jquery.onload = () => {
                        const plugin = document.createElement('script');
                        plugin.src = './../../../../public/animated-headline/js/main.js';
                        document.body.appendChild(plugin);
                };
                document.body.appendChild(jquery);
        }
}