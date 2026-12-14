import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../shared-services/authService/auth.service';

declare var $: any;
import 'select2';
import { environment } from '../../../../environments/environment';
import { NewPromotionService } from './new-promotion.service';
import { newPromotionModel } from './new-promotion.models';

@Component({
  selector: 'app-new-promotion',
  imports: [CommonModule, FormsModule],
  templateUrl: './new-promotion.component.html',
})
export class NewPromotionComponent implements OnInit, AfterViewInit {
  showPopup: boolean = false;
  apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  isLoading: boolean = false;
  promotionList: any[] = [];

  constructor(
    public service: NewPromotionService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.fetchPromotionList();
  }

  ngAfterViewInit(): void {}

  openPopup(ID: number): void {
    this.showPopup = true;
    if (!ID) return;
    this.editPromotion(ID);
  }

  closePopup(): void {
    this.showPopup = false;
  }

  fetchPromotionList(): void {
    this.isLoading = true;

    this.service.getNewPromotionList().subscribe({
      next: (res: any) => {
        this.promotionList = res || [];
        this.isLoading = false;
        console.log('Fetched promotions:', this.promotionList);
      },
      error: (err: any) => {
        console.error('Error fetching promotions:', err);
        this.isLoading = false;
      },
    });
  }




editPromotion(ID: number): void {
  this.service.getById(ID).subscribe({
    next: (res: any) => {
      // API बाट आएको डाटालाई सिधै service को model मा assign गर्ने
      this.service.newPromotionModel = res;

      // Date Input (yyyy-MM-dd) को लागि Date Format milaune (यदि template मा <input type="date"> छ भने)
      if (res.startDate) {
        this.service.newPromotionModel.startDate = res.startDate.split('T')[0];
      }
      if (res.endDate) {
        this.service.newPromotionModel.endDate = res.endDate.split('T')[0];
      }

      console.log('Fetched promotion for editing:', this.service.newPromotionModel);

      // (Optional) Modal/Form खोल्ने वा Scroll To Top गर्ने
    },
    error: (err: any) => {
      console.error('Error fetching promotion for editing:', err);
    },
  });
}
}
