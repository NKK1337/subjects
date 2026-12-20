import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { scan } from 'rxjs';
import { ShopService } from '../shop-service';

@Component({
  imports: [],
  selector: 'app-recently-viewed',
  styleUrl: './recently-viewed.css',
  templateUrl: './recently-viewed.html',
})
export class RecentlyViewed {
  items = toSignal(
    inject(ShopService).viewed$.pipe(scan((all, p) => [...all, p], [] as { name: string }[])),
    {
      initialValue: [] as { name: string }[],
    },
  );
}
