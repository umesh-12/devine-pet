import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CartEventService } from '../../common/service/cart-event.service';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LogoCarouselService } from './logo-carousel.service';

@Component({
  selector: 'app-logo-carousel',
  imports: [CommonModule, RouterModule],
  templateUrl: './logo-carousel.component.html',
})
export class LogoCarouselComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  brandList: any[] = [];

  constructor(
    public service: LogoCarouselService,
    private toastr: ToastrService,
    private el: ElementRef,
    private cdr: ChangeDetectorRef // ChangeDetectorRef थपिएको छ
  ) {}

  ngOnInit(): void {
    this.fetchBrandList();
  }

  ngAfterViewInit(): void {}

  fetchBrandList(): void {
    this.isLoading = true;

    this.service.getAllBrands().subscribe({
      next: (res: any) => {
        this.brandList = res?.data || [];
        this.brandList = this.brandList.filter(
          (item) => item?.isActive === true,
        );

        console.log('Fetched brand list:', this.brandList);

        this.isLoading = false;
        this.cdr.detectChanges(); // View re-render गराउन थपिएको छ
      },
      error: (err: any) => {
        console.error('Error fetching brands:', err);
        this.isLoading = false;
      },
    });
  }

  // ब्रान्ड नाम अनुसार brandId पाउनको लागि function
  getBrandIdByName(brandName: string): number | null {
    if (!this.brandList || this.brandList.length === 0) {
      return null;
    }
    const brand = this.brandList.find(
      (b) => b.brandName?.trim().toLowerCase() === brandName.trim().toLowerCase(),
    );
    return brand ? brand.brandId : null;
  }
}
