import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
declare var $: any;
@Component({
  selector: 'app-page-sidebar',
  standalone: true,
  imports: [RouterLink, CommonModule, MatExpansionModule, NgbDropdownModule],
  templateUrl: './page-sidebar.component.html',
})
export class PageSidebarComponent implements AfterViewInit {
  @Input() isSidebarCollapsed: boolean = false;
  @Input() isToggle: boolean = false;

  panelOpenState = signal(false);

  @Output() menuToggle = new EventEmitter<void>();

  constructor(private router: Router) {}

  onHamburgerClick() {
    this.menuToggle.emit();
  }

  ngAfterViewInit(): void {
    this.collapseSidebar();
  }

  closeMenu() {
    // this.isSidebarCollapsed = true;
  }

  collapseSidebar() {
    const component: any = this;

    $('.mat-expansion-panel ').on('click', function () {
      setTimeout(() => {
        if ($('.layout-sidenav').hasClass('collapsed')) {
          component.onHamburgerClick();
        } else {
        }
      });
    });
  }

  handleSubMenuClick(formName: any, menuName: any) {
    formName && menuName
      ? localStorage.setItem(
          'pageHeadTab',
          JSON.stringify({
            formName: formName,
            menuName: menuName,
          }),
        )
      : null;
  }

  MenuList: any[] = [
    {
      menuId: 1,
      menuName: 'Dashboard',
      menuIcon: 'ri-dashboard-line',
      path: '/dashboard',
      shortCutKey: '',
      formName: 'dashboard',
      extra1: 'infinity',
    },
    {
      menuId: 2,
      menuName: 'Company Details',
      menuIcon: 'ri-building-line',
      path: '/company-detail',
      shortCutKey: '',
      formName: 'CompanyDetail',
      extra1: 'next',
      children: [
        {
          menuId: 2.1,
          menuName: 'Company',
          menuIcon: 'ri-building-4-line',
          path: '/company-detail/company',
          shortCutKey: '',
          formName: 'Company',
          extra1: 'infinity',
        },
        {
          menuId: 2.2,
          menuName: 'Branch',
          menuIcon: 'ri-git-branch-line',
          path: '/company-detail/branch',
          shortCutKey: '',
          formName: 'Branch',
          extra1: 'infinity',
        },
      ],
    },
    {
      menuId: 3,
      menuName: 'Products',
      menuIcon: 'ri-shopping-bag-3-line',
      path: '/products',
      shortCutKey: '',
      formName: 'Products',
      extra1: 'infinity',
      children: [
        {
          menuId: 3.1,
          menuName: 'Products List',
          menuIcon: 'ri-list-check-2',
          path: '/products/products',
          shortCutKey: '',
          formName: 'products-list',
          extra1: 'infinity',
        },
        {
          menuId: 3.2,
          menuName: 'Product Category',
          menuIcon: 'ri-grid-line',
          path: '/products/category',
          shortCutKey: '',
          formName: 'category',
          extra1: 'infinity',
        },
        {
          menuId: 3.3,
          menuName: 'Product Type',
          menuIcon: 'ri-shape-line',
          path: '/products/product-type',
          shortCutKey: '',
          formName: 'product-type',
          extra1: 'infinity',
        },
        {
          menuId: 3.4,
          menuName: 'Product Batch',
          menuIcon: 'ri-stack-line',
          path: '/products/product-batch',
          shortCutKey: '',
          formName: 'product-batch',
          extra1: 'infinity',
        },
        {
          menuId: 3.5,
          menuName: 'Product Review',
          menuIcon: 'ri-star-line',
          path: '/products/product-review',
          shortCutKey: '',
          formName: 'product-review',
          extra1: 'infinity',
        },
        {
          menuId: 3.6,
          menuName: 'Product Unit',
          menuIcon: 'ri-scales-3-line',
          path: '/products/product-unit',
          shortCutKey: '',
          formName: 'product-unit',
          extra1: 'infinity',
        },
        {
          menuId: 3.7,
          menuName: 'Product Brand',
          menuIcon: 'ri-price-tag-3-line',
          path: '/products/product-brand',
          shortCutKey: '',
          formName: 'product-brand',
          extra1: 'infinity',
        },
      ],
    },
    {
      menuId: 4,
      menuName: 'Pet Type',
      menuIcon: 'ri-heart-pulse-line',
      path: '/pet-type',
      shortCutKey: '',
      formName: 'PetType',
      extra1: 'infinity',
    },
    {
      menuId: 5,
      menuName: 'Orders',
      menuIcon: 'ri-shopping-cart-2-line',
      path: '/admin-orders',
      shortCutKey: '',
      formName: 'Orders',
      extra1: 'infinity',
    },
    {
      menuId: 6,
      menuName: 'Sales',
      menuIcon: 'ri-money-dollar-circle-line',
      path: '/sales',
      shortCutKey: '',
      formName: 'sales',
      extra1: 'infinity',
      children: [
        {
          menuId: 6.1,
          menuName: 'Sales Return',
          menuIcon: 'ri-arrow-go-back-line',
          path: '/sales/sales-return',
          shortCutKey: '',
          formName: 'sales-return',
          extra1: 'infinity',
        },
        {
          menuId: 6.2,
          menuName: 'Sales Return List',
          menuIcon: 'ri-file-list-2-line',
          path: '/sales/sales-return-list',
          shortCutKey: '',
          formName: 'sales-return-list',
          extra1: 'infinity',
        },
      ],
    },
    {
      menuId: 7,
      menuName: 'Appointment',
      menuIcon: 'ri-calendar-check-line',
      path: '/appointment',
      shortCutKey: '',
      formName: 'Appointment',
      extra1: 'infinity',
    },
    {
      menuId: 8,
      menuName: 'Stock Report',
      menuIcon: 'ri-file-chart-line',
      path: '/stock',
      shortCutKey: '',
      formName: 'stock',
      extra1: 'infinity',
      children: [
        {
          menuId: 8.1,
          menuName: 'Stock Details',
          menuIcon: 'ri-file-list-3-line',
          path: '/stock/stock-details',
          shortCutKey: '',
          formName: 'StockDetails',
          extra1: 'infinity',
        },
        {
          menuId: 8.2,
          menuName: 'Stock Ledger',
          menuIcon: 'ri-book-open-line',
          path: '/stock/stock-ledger',
          shortCutKey: '',
          formName: 'StockLedger',
          extra1: 'infinity',
        },
        {
          menuId: 8.3,
          menuName: 'Stock Out',
          menuIcon: 'ri-logout-box-r-line',
          path: '/stock/stock-out',
          shortCutKey: '',
          formName: 'StockOut',
          extra1: 'infinity',
        },
      ],
    },
    {
      menuId: 9,
      menuName: 'Notification Promotion',
      menuIcon: 'ri-notification-3-line',
      path: '/promotion',
      shortCutKey: '',
      formName: 'promotion',
      extra1: 'infinity',
    },
    {
      menuId: 10,
      menuName: 'Advert Promotion',
      menuIcon: 'ri-megaphone-line',
      path: '/AddPromotion',
      shortCutKey: '',
      formName: 'AddPromotion',
      extra1: 'infinity',
    },
    {
      menuId: 11,
      menuName: 'Settings',
      menuIcon: 'ri-settings-4-line',
      path: '/settings',
      shortCutKey: '',
      formName: 'settings',
      extra1: 'infinity',
      children: [
        {
          menuId: 11.1,
          menuName: 'Fiscal Year',
          menuIcon: 'ri-calendar-event-line',
          path: '/settings/fiscal-year',
          shortCutKey: '',
          formName: 'fiscal-year',
          extra1: 'infinity',
        },
        {
          menuId: 11.2,
          menuName: 'Prefix Suffix',
          menuIcon: 'ri-text-spacing',
          path: '/settings/prefix-suffix',
          shortCutKey: '',
          formName: 'PrefixSuffix',
          extra1: 'infinity',
        },
      ],
    },
  ];
}
