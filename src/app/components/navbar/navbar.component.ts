import { Component, inject } from '@angular/core';
import { ThemeService } from '../../services/theme/theme.service';

@Component({
        imports: [],
        selector: 'app-navbar',
        styleUrl: './navbar.component.scss',
        templateUrl: './navbar.component.html',
})
export class NavbarComponent {
        public themeService = inject(ThemeService);
}