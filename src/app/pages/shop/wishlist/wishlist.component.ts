import { Component } from '@angular/core';

import { FooterComponent } from '../../../footer/footer.component';
import { HeaderComponent } from '../../../header/header.component';
import { products } from '../../../../data';
import { ProductCardComponent } from '../../../components/product-card/product-card.component';

@Component({
  selector: 'app-wishlist',
  imports: [HeaderComponent, FooterComponent, ProductCardComponent],
  templateUrl: './wishlist.component.html',
})
export class WishlistComponent {

    public productss: any[] = products;
}
