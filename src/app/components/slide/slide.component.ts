import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import Splide from '@splidejs/splide';

@Component({
  selector: 'app-slide',
  imports: [CommonModule],

  templateUrl: './slide.component.html',
})
export class SlideComponent implements OnInit, AfterViewInit {
  @ViewChild('slide') splideElement!: ElementRef;

  // Splide Slider सुरु गर्ने फङ्सन
  initSplide() {
    if (this.splideElement && this.splideElement.nativeElement) {
      new Splide(this.splideElement.nativeElement, {
        type: 'loop',
        perPage: 1,
        perMove: 1,
        autoplay: false,
        interval: 3000,
        pauseOnHover: false,
        arrows: false,
        pagination: false,
        gap: '0',
        breakpoints: {
          1200: { perPage: 1 },
          992: { perPage: 1 },
          768: { perPage: 1 },
          576: { perPage: 1 }, // मोबाइलमा १ वटा फोटो
        },
      }).mount();
    }
  }

  ngAfterViewInit(): void {
    this.initSplide();
  }
  ngOnInit(): void {}
}
