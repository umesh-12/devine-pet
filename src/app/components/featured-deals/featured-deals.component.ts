import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, OnInit } from '@angular/core';
import Splide from '@splidejs/splide';
import { FeaturedDealsService } from './featured-deals.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-featured-deals',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './featured-deals.component.html',
})
export class FeaturedDealsComponent implements AfterViewInit, OnInit {
  isLoading: boolean = false;
  categoryList: any[] = [];
  dogFodCategory: any;
  // १. Main Image को Default Source Variable
  mainImageSrc: string =
    '../../../../assets/images/single-product/single-product-1.jpg';

  constructor(public service: FeaturedDealsService) {}
  ngAfterViewInit(): void {
    // new Splide('#product-thumb-splide', {
    //   perPage: 4,
    //   gap: '10px',
    //   pagination: false,
    //   arrows: false,
    //   rewind: true,
    //   breakpoints: {
    //     768: { perPage: 3 },
    //     480: { perPage: 2 },
    //   },
    // }).mount();
  }

  // २. Thumbnail click गर्दा main image change गर्ने Function
  // changeImage(newSrc: string): void {
  //   // 210x वाला थम्बनेल इमेजलाई high resolution (1100x) मा बदलेर मेन इमेजमा हाल्ने
  //   this.mainImageSrc = newSrc.replace('_210x', '_1100x');
  // }

  ngOnInit(): void {
    this.fetchcategoryList();
  }

  fetchcategoryList() {
    this.isLoading = true;
    this.service.getCategories().subscribe({
      next: (res: any) => {
        this.categoryList = res.data;
        this.dogFodCategory = this.categoryList.find(
          (item) => item.categoryName?.trim().toLowerCase() === 'dog food',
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
