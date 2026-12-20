import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith, switchMap, timer } from 'rxjs';
import { RecentlyViewed } from './recently-viewed/recently-viewed';
import { Product, ShopService } from './shop-service';

@Component({
  selector: 'app-root',
  imports: [RecentlyViewed],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly shop = inject(ShopService);

  readonly products: Product[] = [
    { id: 1, name: 'ყავა', price: 6 },
    { id: 2, name: 'ჩაი', price: 4 },
    { id: 3, name: 'ხაჭაპური', price: 12 },
    { id: 4, name: 'ლიმონათი', price: 5 },
  ];

  readonly cart = toSignal(this.shop.cart$, { requireSync: true });
  readonly count = computed(() => this.cart().length);
  readonly total = computed(() => this.cart().reduce((sum, p) => sum + p.price, 0));

  readonly toast = toSignal(
    this.shop.notify$.pipe(
      switchMap((message) =>
        timer(2000).pipe(
          map(() => ''),
          startWith(message),
        ),
      ),
    ),
    { initialValue: '' },
  );

  readonly cartOpen = signal(false);
  readonly viewedOpen = signal(false);
  readonly paying = signal(false);

  constructor() {
    effect(() => {
      localStorage.setItem('cart', JSON.stringify(this.cart()));
    });
  }

  view(p: Product) {
    this.shop.view(p);
  }

  add(p: Product) {
    this.shop.add(p);
  }

  remove(index: number) {
    this.shop.remove(index);
  }

  toggleCart() {
    this.cartOpen.update((open) => !open);
  }

  toggleViewed() {
    this.viewedOpen.update((open) => !open);
  }

  pay() {
    this.paying.set(true);
    this.shop.checkout().subscribe({
      next: (result) => this.shop.notify$.next(`შეკვეთა მიღებულია (${result})`),
      complete: () => {
        this.paying.set(false);
        this.cartOpen.set(false);
      },
    });
  }
}
