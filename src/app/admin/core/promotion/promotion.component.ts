import { AfterViewInit, Component, ElementRef, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
declare var $: any;
import 'select2';
import Swal from 'sweetalert2';
import { PromotionService } from './promotion.service';
import { promotionModel } from './promotion.models';

@Component({
  selector: 'app-pet-type',
  imports: [CommonModule, FormsModule],
  templateUrl: './promotion.component.html',
})
export class PromotionComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;

  constructor(
    public service: PromotionService,
    private toastr: ToastrService,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  // save promotion
  savePromotion() {
    let payload = {
      title: this.service.promotionModel.title,
      message:  this.service.promotionModel.message,
      referenceId: 0,
    };
    this.isLoading = true;
    this.service.savePromotion(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.toastr.success('Promotion added successfully');
        this.reset();
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }
  reset() {
    this.service.promotionModel = new promotionModel();
  }
}
