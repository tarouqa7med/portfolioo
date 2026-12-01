import { Component, signal } from '@angular/core';
import { Header } from './components/header/header.component';
import { LoadingPage } from './components/loadingPage/loadingPage.component';

@Component({
  imports: [ Header, LoadingPage],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Portfolio');
}
