import { CommonModule } from '@angular/common';
import { Component, AfterViewInit } from '@angular/core';
import Splide from '@splidejs/splide';
import { products } from '../../../data';
import { ProductCardComponent } from '../product-card/product-card.component';

interface Product {
  id: number;
  title: string;
  link: string;
  image1: string;
  image2: string;
  isOnSale: boolean;
  regularPrice: string;
  salePrice: string;
  comparePrice?: string;
  rating: number;
  reviewsCount: number;
}

@Component({
  selector: 'app-recent-product',
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './recent-product.component.html',
})
export class RecentProductComponent implements AfterViewInit {
  // Dynamic products list (API/Data Source बाट आउने ठाउँ)
  public productss: any[] = products;
  ngAfterViewInit(): void {
    new Splide('#recent-product-splide', {
      perPage: 5, // स्क्रिनमा ६ वटा Card देखाउन
      gap: '15px', // Cards हरूको बीचको स्पेस
      pagination: false, // Dots indicator हटाउन
      arrows: true, // Next / Prev एरो ल्याउन
      rewind: true,
      breakpoints: {
        1400: { perPage: 4 }, // Laptop मा ४ वटा
        992: { perPage: 3 }, // Tablet मा ३ वटा
        576: { perPage: 1 }, // Mobile मा १ वटा
      },
    }).mount();
  }
}
