import { AfterViewInit, Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../header/header.component';
import { FooterComponent } from '../../footer/footer.component';
import { AboutService } from './about.service';

@Component({
  selector: 'app-about',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  categoryList: any[] = [];
  ngOnInit(): void {}

  ngAfterViewInit(): void {}
  constructor(public service: AboutService) {}
  // Fetch category List for menu

  fetchcategoryList() {
    this.isLoading = true;
    this.service.getCategories().subscribe({
      next: (res: any) => {
        debugger;
        this.categoryList = res.data;

        // this.catFoodCategory = this.categoryList.find(
        //   (item) => item.categoryName?.trim().toLowerCase() === 'cat food',
        // );

        this.isLoading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }
}
