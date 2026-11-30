import { Component, inject } from '@angular/core';
import { ThemeService } from './../../services/theme.service';

@Component({
        imports: [],
        selector: 'app-navbar',
        styleUrl: './navbar.component.scss',
        templateUrl: './navbar.component.html',
})
export class Navbar {
        public themeService = inject(ThemeService);
}