import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CanvasJSAngularChartsModule } from '@canvasjs/angular-charts';
import { NgbAccordionModule } from '@ng-bootstrap/ng-bootstrap';
import { DashboardService } from './dashboard.service'; // Path correct garnuhos

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CanvasJSAngularChartsModule, NgbAccordionModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit, OnDestroy {
  isLoading = true;
  dashboardData: any = null;

  // Chart Instances Safe Storage (Prevents timing/destroy crash)
  private salesChartInstance: any = null;
  private orderStatusChartInstance: any = null;
  private topProductsChartInstance: any = null;

  // 1. Sales Overview Chart (Spline Area Chart)
  salesChartOptions: any = {
    animationEnabled: true,
    theme: 'light2',
    title: {
      text: 'Sales Trend Overview',
      fontSize: 16,
      fontFamily: 'Quicksand, sans-serif',
      fontWeight: 600,
      color: '#2B3234',
    },
    axisX: {
      valueFormatString: 'DD MMM',
      labelAngle: -30
    },
    axisY: {
      title: 'Amount (Rs)',
      prefix: 'Rs. '
    },
    data: [{
      type: 'splineArea',
      color: '#679ec4',
      markerColor: '#51aa9a',
      xValueFormatString: 'DD MMM YYYY',
      yValueFormatString: 'Rs #,##0',
      dataPoints: []
    }]
  };

  // 2. Order Status Chart (Doughnut / Pie Chart)
  orderStatusChartOptions: any = {
    animationEnabled: true,
    title: {
      text: 'Order Status Distribution',
      fontSize: 16,
      fontFamily: 'Quicksand, sans-serif',
      fontWeight: 600
    },
    data: [{
      type: 'doughnut',
      showInLegend: true,
      legendText: '{label}',
      indexLabel: '{label}: {y}',
      dataPoints: []
    }]
  };

  // 3. Top Products Chart (Bar Chart)
  topProductsChartOptions: any = {
    animationEnabled: true,
    title: {
      text: 'Top Selling Products',
      fontSize: 16,
      fontFamily: 'Quicksand, sans-serif',
      fontWeight: 600
    },
    axisX: {
      interval: 1
    },
    axisY: {
      title: 'Sales Amount (Rs)'
    },
    data: [{
      type: 'bar',
      color: '#20c997',
      dataPoints: []
    }]
  };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  // Chart instances save garna HTML templates bata bind garna sakincha: (chartInstance)="getSalesChartInstance($event)"
  getSalesChartInstance(chart: any): void {
    this.salesChartInstance = chart;
  }

  getOrderStatusChartInstance(chart: any): void {
    this.orderStatusChartInstance = chart;
  }

  getTopProductsChartInstance(chart: any): void {
    this.topProductsChartInstance = chart;
  }

  fetchDashboardData(): void {
    this.isLoading = true;
    this.dashboardService.getDashboard().subscribe({
      next: (res: any) => {
        this.dashboardData = res;
        this.bindSalesChart(res?.salesOverview || []);
        this.bindOrderStatusChart(res?.orderStatus || []);
        this.bindTopProductsChart(res?.topSellingProducts || []);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
        this.isLoading = false;
      }
    });
  }

  // Sales Dynamic Mapping
  private bindSalesChart(salesData: any[]): void {
    const points = salesData.map((item) => ({
      x: item.salesDate ? new Date(item.salesDate) : new Date(),
      y: item.salesAmount || 0
    }));

    this.salesChartOptions = {
      ...this.salesChartOptions,
      data: [{ ...this.salesChartOptions.data[0], dataPoints: points }]
    };

    if (this.salesChartInstance) {
      this.salesChartInstance.render();
    }
  }

  // Order Status Dynamic Mapping
  private bindOrderStatusChart(statusData: any[]): void {
    const points = statusData.map((item) => ({
      label: item.statusName || 'Unknown',
      y: item.orderCount || 0
    }));

    this.orderStatusChartOptions = {
      ...this.orderStatusChartOptions,
      data: [{ ...this.orderStatusChartOptions.data[0], dataPoints: points }]
    };

    if (this.orderStatusChartInstance) {
      this.orderStatusChartInstance.render();
    }
  }

  // Top Selling Products Dynamic Mapping
  private bindTopProductsChart(productsData: any[]): void {
    const points = productsData.slice(0, 5).map((item) => ({
      label: item.productName || 'Product',
      y: item.salesAmount || 0
    }));

    this.topProductsChartOptions = {
      ...this.topProductsChartOptions,
      data: [{ ...this.topProductsChartOptions.data[0], dataPoints: points }]
    };

    if (this.topProductsChartInstance) {
      this.topProductsChartInstance.render();
    }
  }

  // Helper function: Name initials extraction (Safe for Angular 19 Strict Mode)
  getInitial(name: string | null | undefined): string {
    if (!name) return '?';
    return name.trim().charAt(0).toUpperCase();
  }

  // Memory Leak ra Uncaught TypeError (startTime) bata bachna Lifecycle Cleanup
  ngOnDestroy(): void {
    if (this.salesChartInstance) {
      this.salesChartInstance.destroy();
    }
    if (this.orderStatusChartInstance) {
      this.orderStatusChartInstance.destroy();
    }
    if (this.topProductsChartInstance) {
      this.topProductsChartInstance.destroy();
    }
  }
}
