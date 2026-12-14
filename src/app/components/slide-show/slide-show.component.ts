import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import Splide from '@splidejs/splide';
import { SlideShowService } from './slide-show.service';

@Component({
  selector: 'app-slide-show',
  imports: [CommonModule, RouterModule],
  templateUrl: './slide-show.component.html',
})
export class SlideShowComponent implements OnInit, AfterViewInit {
  @ViewChild('splide') splideElement!: ElementRef;
  categoryList: any[] = [];
  isLoading: boolean = false;
  accessoriesCategory: any;
  catFoodCategory: any;

  constructor(public service: SlideShowService) {}

  // Splide Slider सुरु गर्ने फङ्सन
  initSplide() {
    if (this.splideElement && this.splideElement.nativeElement) {
      new Splide(this.splideElement.nativeElement, {
        type: 'loop',
        perPage: 1,
        perMove: 1,
        autoplay: true,
        interval: 3500,
        pauseOnHover: false,
        arrows: true,
        pagination: true,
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
  ngOnInit(): void {
    this.fetchcategoryList();
  }

  fetchcategoryList() {
    this.isLoading = true;
    this.service.getCategories().subscribe({
      next: (res: any) => {
        this.categoryList = res.data;
        this.accessoriesCategory = this.categoryList.find(
          (item) => item.categoryName?.trim().toLowerCase() === 'accessories',
        );

        this.catFoodCategory = this.categoryList.find(
          (item) => item.categoryName?.trim().toLowerCase() === 'cat food',
        );

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }
}
