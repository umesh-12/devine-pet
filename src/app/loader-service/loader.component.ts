import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loader.component.html',
})
export class LoaderComponent {
  isLoading = true;

  logo = 'assets/images/logo1.png';
  dogImage = 'assets/images/dog1.png';
  catImage = 'assets/images/cat.png';

  show() {
    this.isLoading = true;
  }

  hide() {
    this.isLoading = false;
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading = false;
    }, 2000);
  }
}
