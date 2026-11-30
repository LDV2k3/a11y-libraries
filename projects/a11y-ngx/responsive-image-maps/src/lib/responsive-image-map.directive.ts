import {
    Directive,
    Input,
    Output,
    ElementRef,
    EventEmitter,
    ContentChildren,
    QueryList,
    AfterViewInit,
    OnDestroy,
    inject,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Subject } from 'rxjs';

import { ResponsiveImageMapsService } from './responsive-image-map.service';
import { ResponsiveImageAreaDirective } from './responsive-image-area.directive';

import { ERROR_MORE_THAN_ONE_IMAGE_TAG, ERROR_NO_IMAGE } from './responsive-image-area.errors';
import type { ImageSize, MapSize } from './responsive-image-map.type';

@Directive({
    // eslint-disable-next-line @angular-eslint/directive-selector
    selector: 'map[name]',
    exportAs: 'responsiveImageMap',
    providers: [ResponsiveImageMapsService],
})
export class ResponsiveImageMapDirective implements AfterViewInit, OnDestroy {
    @Input()
    get name(): string {
        return this.service.mapName;
    }
    set name(name: string) {
        this.service.mapName = name;
    }

    @Output() sizeChanged: EventEmitter<MapSize> = new EventEmitter<MapSize>();

    /** @description The areas directives inside the map. */
    @ContentChildren(ResponsiveImageAreaDirective) areas!: QueryList<ResponsiveImageAreaDirective>;

    private readonly destroy$: Subject<void> = new Subject<void>();

    /** @description The `<img>` element. */
    get imageElement(): HTMLImageElement {
        return this.service.imageElement;
    }

    /** @description The `<map>` element */
    get nativeElement(): HTMLMapElement {
        return this.hostElement.nativeElement;
    }

    /** @description The scale factor of the image. */
    get scaleFactor(): ImageSize {
        return this.service.scaleFactor;
    }

    /** @description The image size and position. */
    get imageSize(): MapSize {
        return this.service.imageSize;
    }

    private resizeObserver: ResizeObserver | undefined;

    private readonly hostElement: ElementRef<HTMLMapElement> = inject(ElementRef);
    private readonly service: ResponsiveImageMapsService = inject(ResponsiveImageMapsService);
    private readonly document: Document = inject(DOCUMENT);

    ngAfterViewInit(): void {
        if (!this.service.areas.size || !this.service.isBrowser) return;

        this.initMap();
    }

    ngOnDestroy(): void {
        if (!this.service.isBrowser) return;

        this.resizeObserver?.disconnect();

        this.service.imageElement?.removeEventListener('load', this.onImageLoad);
        this.service.imageElement?.removeEventListener('error', this.onImageError);

        this.destroy$.next();
        this.destroy$.complete();
    }

    /** @description Update the image size and its `<area>` coordinates on demand. */
    update(): void {
        if (!this.service.areas.size || !this.service.isBrowser) return;

        if (!this.service.imageElement) this.initMap();
        else this.service.update();
    }

    private initMap(): void {
        const useMap: string = `[usemap="#${this.name}"]`;
        const imageElements: HTMLImageElement[] = Array.from(this.document.querySelectorAll(`img${useMap}`));

        if (imageElements.length !== 1) {
            if (!imageElements.length) console.warn(ERROR_NO_IMAGE(useMap));
            else console.warn(ERROR_MORE_THAN_ONE_IMAGE_TAG(useMap));

            return;
        }

        this.service.imageElement = imageElements[0];

        this.service.imageElement.addEventListener('load', this.onImageLoad);
        this.service.imageElement.addEventListener('error', this.onImageError);

        this.observeImage();
    }

    private observeImage(): void {
        if (typeof ResizeObserver === 'undefined') return;

        if (!this.resizeObserver)
            this.resizeObserver = new ResizeObserver(() => {
                if (!this.service.imageLoaded) return;

                const { width: savedWidth, height: savedHeight } = this.service.imageSize;
                const { clientWidth: currentWidth, clientHeight: currentHeight } = this.service.imageElement;
                const sameSize: boolean = savedWidth === currentWidth && savedHeight === currentHeight;
                if (sameSize) return;

                this.service.update();
                this.sizeChanged.emit(this.service.imageSize);
            });

        this.resizeObserver.observe(this.service.imageElement);
    }

    private onImageLoad = (() => {
        if (!this.service.imageLoaded) return;
        this.observeImage();
    }).bind(this);

    private onImageError = (() => {
        this.service.reset();
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
    }).bind(this);
}
