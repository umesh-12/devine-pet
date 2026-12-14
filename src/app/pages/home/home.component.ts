import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  CUSTOM_ELEMENTS_SCHEMA,
  ViewChild,
} from '@angular/core';
declare var $: any;
import { HeaderComponent } from '../../header/header.component';
import { FooterComponent } from '../../footer/footer.component';
import { HomeService } from './home.service';
import { ToastrService } from 'ngx-toastr';
import { ShopCommonService } from '../../common/service/shop-common.service';
import { CommonModule } from '@angular/common';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { FormsModule } from '@angular/forms';
import { CartEventService } from '../../common/service/cart-event.service';
import { Router, RouterModule } from '@angular/router';

import Splide from '@splidejs/splide';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../shared-services/authService/auth.service';
import { FeaturedDealsComponent } from '../../components/featured-deals/featured-deals.component';
import { BestSellingComponent } from '../../components/best-selling/best-selling.component';
import { RecentProductComponent } from '../../components/recent-product/recent-product.component';
import { SlideShowComponent } from '../../components/slide-show/slide-show.component';
import { PetInfoComponent } from '../../components/pet-info/pet-info.component';
import { BannerColComponent } from '../../components/banner-col/banner-col.component';
import { SpacedComponent } from '../../components/spaced/spaced.component';
import { LogoCarouselComponent } from '../../components/logo-carousel/logo-carousel.component';
import { GalleryComponent } from '../../components/gallery/gallery.component';
import { SlideComponent } from '../../components/slide/slide.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeaderComponent,
    FooterComponent,
    CommonModule,
    FormsModule,
    RouterModule,
    FeaturedDealsComponent,
    BestSellingComponent,
    RecentProductComponent,
    SlideShowComponent,
    PetInfoComponent,
    BannerColComponent,
    SpacedComponent,
    LogoCarouselComponent,
    GalleryComponent,
    SlideComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // <-- Add this line
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, AfterViewInit {
  public baseUrl = environment.apiBaseUrl;

  constructor(
    public HomeService: HomeService,
    public service: ShopCommonService,
    private el: ElementRef,
    private toastr: ToastrService,
    private router: Router,
    private authService: AuthService,
    private cartEventService: CartEventService,
  ) {}

  ngAfterViewInit(): void {}
  ngOnInit(): void {}
}
