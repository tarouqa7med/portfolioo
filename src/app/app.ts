import { Component, signal } from '@angular/core';
import { HeaderComponent } from './components/header/header.component';
import { LoadingPageComponent } from './components/loadingPage/loadingPage.component';
import { MyProjectsComponent } from './components/myProjects/myProjects.component';

@Component({
  imports: [HeaderComponent, LoadingPageComponent, MyProjectsComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Portfolio');
}
