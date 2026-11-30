import {
    Directive,
    ElementRef,
    Input,
    Output,
    inject,
    OnInit,
    OnDestroy,
    ChangeDetectorRef,
    EventEmitter,
} from '@angular/core';

import { ResponsiveImageMapsService } from './responsive-image-map.service';

import { ERROR_AREA_WITHOUT_COORDS } from './responsive-image-area.errors';
import type { AreaSize, MapSize } from './responsive-image-map.type';

@Directive({
    // eslint-disable-next-line @angular-eslint/directive-selector
    selector: 'area[shape][coords]',
    exportAs: 'responsiveImageArea',
    host: {
        '[attr.coords]': 'coords',
    },
})
export class ResponsiveImageAreaDirective implements OnInit, OnDestroy {
    @Input() shape!: 'rect' | 'circle' | 'poly';
    @Input()
    get coords(): string {
        return (this.newCoords ?? this.originalCoords)?.join(',') ?? '';
    }
    set coords(coords: string) {
        if (!coords?.trim().length) return;

        this.originalCoords = coords
            .replace(/[^0-9,]/g, '')
            .split(',')
            .map((coord) => parseInt(coord, 10));
    }
    @Input() alt!: string;

    @Output() readonly areaChanged: EventEmitter<AreaSize> = new EventEmitter<AreaSize>();

    get numericCoords(): number[] {
        return this.newCoords ?? this.originalCoords;
    }

    private newCoords: number[] | undefined = undefined;

    private originalCoords!: number[];

    private get isRect(): boolean {
        return this.shape.toLowerCase() === 'rect';
    }

    private get isCircle(): boolean {
        return this.shape.toLowerCase() === 'circle';
    }

    private get isPoly(): boolean {
        return this.shape.toLowerCase() === 'poly';
    }

    /** @description The `<area>` element. */
    get nativeElement(): HTMLAreaElement {
        return this.hostElement.nativeElement;
    }

    /** @description The `<area>` size and position, relative to the image. */
    readonly areaSize: AreaSize = { width: 0, height: 0, left: 0, top: 0 };

    private unregisterArea?: () => void;

    private readonly hostElement: ElementRef<HTMLAreaElement> = inject(ElementRef);
    private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
    private readonly service: ResponsiveImageMapsService = inject(ResponsiveImageMapsService);

    ngOnInit(): void {
        this.unregisterArea = this.service?.registerArea({
            updateCoords: () => this.updateCoords(),
            resetCoords: () => this.resetCoords(),
        });
    }

    ngOnDestroy(): void {
        this.unregisterArea?.();
    }

    /** @description Gets the `<area>` DOMRect info, relative to the viewport. */
    getBoundingClientRect(): DOMRect {
        if (!this.service.isBrowser) return new DOMRect();

        this.service.update();

        const imageSize: MapSize = this.service.imageSize;

        const left: number = this.areaSize.left + imageSize.left;
        const top: number = this.areaSize.top + imageSize.top;
        const width: number = this.areaSize.width;
        const height: number = this.areaSize.height;

        return new DOMRect(left, top, width, height);
    }

    /** @description Updates the `<area>` coordinates based on the current image size. */
    private updateCoords(): void {
        if (!this.originalCoords) {
            console.warn(ERROR_AREA_WITHOUT_COORDS(this.service.mapName));
            return;
        }

        const { width, height } = this.service.scaleFactor;
        const newCoords: number[] = this.originalCoords.map((coord: number, idx: number) =>
            Math.round(coord * (idx % 2 === 0 ? width : height))
        );

        if (this.isPoly) {
            const evenIndexesValues: number[] = newCoords.filter((_, i) => i % 2 === 0);
            const oddIndexesValues: number[] = newCoords.filter((_, i) => i % 2 !== 0);

            const left: number = Math.min(...evenIndexesValues);
            const top: number = Math.min(...oddIndexesValues);

            this.areaSize.width = Math.max(...evenIndexesValues) - left;
            this.areaSize.height = Math.max(...oddIndexesValues) - top;
            this.areaSize.left = left;
            this.areaSize.top = top;
        } else {
            const coordX1: number = newCoords[0]; // (beginning) left
            const coordX2: number = newCoords[2]; // (ending) left / radius
            const coordY1: number = newCoords[1]; // (beginning) top
            const coordY2: number = newCoords[3]; // (ending) top

            if (this.isRect) {
                // It'll cover both scenarios (where the coords start top-left or bottom-right)
                this.areaSize.width = Math.abs(coordX2 - coordX1);
                this.areaSize.height = Math.abs(coordY2 - coordY1);
                this.areaSize.left = Math.min(coordX1, coordX2);
                this.areaSize.top = Math.min(coordY1, coordY2);
            } else if (this.isCircle) {
                this.areaSize.width = coordX2 * 2;
                this.areaSize.height = coordX2 * 2;
                this.areaSize.left = coordX1 - coordX2;
                this.areaSize.top = coordY1 - coordX2;
            }
        }

        this.areaChanged.emit(this.areaSize);

        this.newCoords = newCoords;
        this.cdr.markForCheck();
    }

    /** @description Resets the `<area>` coordinates. */
    private resetCoords(): void {
        this.newCoords = undefined;
        this.cdr.markForCheck();
    }
}
