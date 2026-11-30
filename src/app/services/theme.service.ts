import { Injectable, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ThemeMode = 'light' | 'dark';

@Injectable({
        providedIn: 'root'
})
export class ThemeService {
        private platformId = inject(PLATFORM_ID);

        // Signal بتحتفظ بحالة الثيم الحالية عشان أي Component يقدر يقرأها
        currentTheme = signal<ThemeMode>('dark');

        constructor() {
                // التأكد إن الكود شغال في المتصفح مش على السيرفر
                if (isPlatformBrowser(this.platformId)) {
                        const savedTheme = (localStorage.getItem('theme') as ThemeMode) || 'dark';
                        this.setTheme(savedTheme);
                }
        }

        toggleTheme(): void {
                const nextTheme: ThemeMode = this.currentTheme() === 'dark' ? 'light' : 'dark';
                this.setTheme(nextTheme);
        }

        setTheme(theme: ThemeMode): void {
                this.currentTheme.set(theme);

                if (isPlatformBrowser(this.platformId)) {
                        document.documentElement.setAttribute('data-bs-theme', theme);
                        localStorage.setItem('theme', theme);
                }
        }
}