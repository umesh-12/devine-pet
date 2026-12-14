import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { HeaderComponent } from '../../../header/header.component';
import { FooterComponent } from '../../../footer/footer.component';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterModule],
  templateUrl: './confirmation.component.html',
})
export class ConfirmationComponent implements OnInit {
  orderId: number = 0;
  orderNumber: string = '';

  orderStatus: number = 0;
  paymentStatus: number = 0;
  transactionReference: string = '';
  totalAmount: number = 0;
  message: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.orderId = Number(params['orderId']) || 0;

      this.orderStatus = Number(params['orderStatus']) || 0;

      this.paymentStatus = Number(params['paymentStatus']) || 0;
      this.orderNumber = params['orderNumber'] || '';

      this.transactionReference = params['transactionReference'] || '';

      this.totalAmount = Number(params['totalAmount']) || 0;

      this.message =
        params['message'] || 'Your order has been placed successfully.';
    });
  }
}
