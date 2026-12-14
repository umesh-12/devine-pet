import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';

declare var $: any;
declare var lightbox: any;

interface GalleryItem {
  id: number;
  image: string;
  link?: string;
  alt?: string;
}

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery.component.html',
})
export class GalleryComponent implements OnInit, AfterViewInit {
  @ViewChild('gallery') splideElement!: ElementRef;

  // Dynamic Gallery Data Array
  galleryImages: GalleryItem[] = [
    {
      id: 1,
      image: '../../../assets/images/gallery/photo-1.webp',
      alt: 'Gallery Image 1',
    },
    {
      id: 2,
      image: '../../../assets/images/gallery/photo-2.webp',
      alt: 'Gallery Image 2',
    },
    {
      id: 3,
      image: '../../../assets/images/gallery/photo-3.webp',
      alt: 'Gallery Image 3',
    },
    {
      id: 4,
      image: '../../../assets/images/gallery/photo-2.webp',
      alt: 'Gallery Image 4',
    },
    {
      id: 5,
      image: '../../../assets/images/gallery/photo-1.webp',
      alt: 'Gallery Image 5',
    },
  ];

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    // Lightbox initialize गर्दा undefined error नआओस् भनेर safety check
    if (typeof lightbox !== 'undefined') {
      lightbox.option({
        resizeDuration: 200,
        wrapAround: true,
        fadeDuration: 300,
        imageFadeDuration: 300
      });
    }
  }
}