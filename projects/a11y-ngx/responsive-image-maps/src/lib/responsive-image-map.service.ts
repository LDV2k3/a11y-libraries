import { PLATFORM_ID, Injectable, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import type { ResponsiveImageArea } from './responsive-image-map.type.private';
import type { ImageSize, MapSize } from './responsive-image-map.type';

@Injectable()
export class ResponsiveImageMapsService {
    mapName: string = '';
    imageElement!: HTMLImageElement;

    /** @description Whether the image has been loaded or not. */
    get imageLoaded(): boolean {
        return this.imageElement && this.imageElement.complete && this.imageElement.naturalWidth > 0;
    }

    /** @description The scale factor of the image. */
    get scaleFactor(): ImageSize {
        const { width, fullWidth, height, fullHeight } = this.imageSize;
        return { width: width / fullWidth, height: height / fullHeight };
    }

    /** @description The image size and position. */
    readonly imageSize: MapSize = { left: 0, top: 0, width: 0, height: 0, fullWidth: 0, fullHeight: 0 };

    /** @description The available <area> directives. */
    readonly areas: Set<ResponsiveImageArea> = new Set<ResponsiveImageArea>();

    /** @description Whether is browser or server. */
    readonly isBrowser: boolean;

    constructor() {
        this.isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    }

    /** @description Registers a new `<area>` to update/reset data. */
    registerArea(handlers: ResponsiveImageArea): () => void {
        this.areas.add(handlers);
        return () => this.areas.delete(handlers);
    }

    /** @description Resets image size data & every `<area>` to its original coords. */
    reset(): void {
        Object.assign(this.imageSize, { top: 0, left: 0, width: 0, height: 0, fullWidth: 0, fullHeight: 0 });
        this.areas.forEach((area) => area.resetCoords());
    }

    /** @description Updates image size data & every `<area>` with its resized coords. */
    update(): void {
        this.updateImageSize();
        this.areas.forEach((area) => area.updateCoords());
    }

    /** @description Updates the image size. */
    private updateImageSize(): void {
        const { clientWidth, clientHeight, naturalWidth, naturalHeight } = this.imageElement;
        const { top, left }: DOMRect = this.imageElement.getBoundingClientRect();

        this.imageSize.top = top;
        this.imageSize.left = left;
        this.imageSize.width = clientWidth;
        this.imageSize.height = clientHeight;
        this.imageSize.fullWidth = naturalWidth;
        this.imageSize.fullHeight = naturalHeight;
    }
}
