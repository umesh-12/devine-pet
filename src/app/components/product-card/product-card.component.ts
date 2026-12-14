import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent implements OnInit {
  public apiBaseUrlForProduct = environment.apiBaseUrlForProduct;

  // Layout Controls
  @Input() variant: 'standard' | 'grid-5' = 'standard'; // Defualt standard
  @Input() showRating: boolean = true;

  @Input() product: any;
  @Input() AvailableQty!: number;
  @Input() isSubmitting: boolean = false;

  @Output() addToCartClick = new EventEmitter<any>(); //हामी कार्ड भित्र एउटा घण्टी (EventEmitter) बनाउँछौँ, जसको नाम addToCartClick राखौँ। जसले बाहिर डाटा बोकेर जान्छ
  @Output() addCart = new EventEmitter<any>();

  constructor() {

  }
  onBasketClick(event: Event) {
    // १. एउटा प्याकेट (Object) भित्र दुवै कुरा प्याक गर्ने
    const packet = {
      clickEvent: event,
      productData: this.product,
    };

    // २. अब .emit() भित्र त्यो 'packet' हालेर बाहिर पठाउने
    this.addToCartClick.emit(packet);
  }

  addCartClick(event: Event) {

    const packet = {
      clickEvent: event,
      productData: this.product,
    };

    this.addCart.emit(packet);
  }

  //  होम पेज हो कि होइन चिन्नको लागि नयाँ इनपुट (Default मा false हुन्छ)
  @Input() isHomePage: boolean = false;
  @Input() baseketIcon: boolean = false;

  ngOnInit(): void {
    // १. डाटा आएको छ कि छैन यहाँ चेक गर्नुहोस्
    // console.log('ngOnInit inside ProductCard:', this.product);
  }
}

// १. चाइल्डमा (Emit गर्ने):  this.घण्टीको_नाम.emit(जे_पठाउने_हो);
// २. प्यारेन्ट HTML मा:      (घण्टीको_नाम)="फङ्सन($event)"
// ३. प्यारेन्ट TS मा:        फङ्सन(पहिलो_डाटा, दोस्रो_डाटा) { ... }
