import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID, Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

import { A11yResponsiveImageMapsModule } from './responsive-image-map.module';
import { ResponsiveImageMapDirective } from './responsive-image-map.directive';
import { ResponsiveImageAreaDirective } from './responsive-image-area.directive';

import type { AreaSize, MapSize } from './responsive-image-map.type';
import * as ERRORS from './responsive-image-area.errors';

const coordsDefault: string[] = ['20,20,50,50', '100,200,50', '150,200,220,400,100,450'];
const widthDefault: number = 600;
const heightDefault: number = 400;

type ExampleName = 'normal' | 'no-coords' | 'duplicated-image' | 'no-areas' | 'no-image';

@Component({
    template: `
        <ng-container [ngSwitch]="showExample">
            <ng-container *ngSwitchCase="'normal'">
                <img [width]="widthDefault" [height]="heightDefault" src="" usemap="#test-map" />
                <map name="test-map" #map="responsiveImageMap">
                    <area shape="rect" [coords]="coordsDefault[0]" #areaRect="responsiveImageArea" />
                    <area shape="circle" [coords]="coordsDefault[1]" #areaCircle="responsiveImageArea" />
                    <area shape="poly" [coords]="coordsDefault[2]" #areaPoly="responsiveImageArea" />
                    <area *ngIf="addNewArea" shape="rect" [coords]="coordsDefault[0]" />
                </map>
            </ng-container>

            <ng-container *ngSwitchCase="'no-coords'">
                <img [width]="widthDefault" [height]="heightDefault" src="" usemap="#test-map-error" />
                <map name="test-map-error" #map="responsiveImageMap">
                    <area shape="rect" coords="" #areaRect="responsiveImageArea" />
                    <area shape="circle" coords="" #areaCircle="responsiveImageArea" />
                    <area shape="poly" coords="" #areaPoly="responsiveImageArea" />
                </map>
            </ng-container>

            <ng-container *ngSwitchCase="'duplicated-image'">
                <img [width]="widthDefault" [height]="heightDefault" src="" usemap="#test-map-error-duplicated-image" />
                <img [width]="widthDefault" [height]="heightDefault" src="" usemap="#test-map-error-duplicated-image" />
                <map name="test-map-error-duplicated-image" #map="responsiveImageMap">
                    <area shape="poly" coords="" />
                </map>
            </ng-container>

            <ng-container *ngSwitchCase="'no-areas'">
                <img [width]="widthDefault" [height]="heightDefault" src="" usemap="#test-map-error-no-areas" />
                <map name="test-map-error-no-areas" #map="responsiveImageMap"></map>
            </ng-container>

            <ng-container *ngSwitchCase="'no-image'">
                <img
                    *ngIf="showImageInNoImageExample"
                    [width]="widthDefault"
                    [height]="heightDefault"
                    src=""
                    usemap="#test-map-error-no-image" />
                <map name="test-map-error-no-image" #map="responsiveImageMap">
                    <area shape="rect" [coords]="coordsDefault[0]" />
                </map>
            </ng-container>
        </ng-container>
    `,
    host: {
        '[class.contained]': 'containImage',
        '[style.width.px]': 'containImage ? containImageWidth : null',
        '[style.height.px]': 'containImage ? containImageHeight : null',
    },
    styles: [
        `
            :host.contained {
                position: fixed;
                top: 0;
                left: 0;
                display: inline-block;

                img {
                    position: absolute;
                    max-width: 100%;
                    height: auto;
                }
            }
            img {
                position: fixed;
                top: 0;
                left: 0;
            }
        `,
    ],
})
class ResponsiveImageMapTestComponent {
    @ViewChild('map') map!: ResponsiveImageMapDirective;
    @ViewChild('areaRect') areaRect!: ResponsiveImageAreaDirective;
    @ViewChild('areaCircle') areaCircle!: ResponsiveImageAreaDirective;
    @ViewChild('areaPoly') areaPoly!: ResponsiveImageAreaDirective;

    showExample: ExampleName = 'normal';
    showImageInNoImageExample: boolean = false;

    addNewArea: boolean = false;

    containImage: boolean = false;
    containImageWidth: number | null = null;
    containImageHeight: number | null = null;

    coordsDefault: string[] = coordsDefault;
    widthDefault: number = widthDefault;
    heightDefault: number = heightDefault;
}

describe('Responsive Image Map Directive', () => {
    let component: ResponsiveImageMapTestComponent;
    let fixture: ComponentFixture<ResponsiveImageMapTestComponent>;

    const resizeCallbacks = new Set<ResizeObserverCallback>();

    const loadExample = (example: ExampleName): void => {
        component.showExample = example;
        fixture.detectChanges();
    };

    const loadImage = (multiplyBy: number = 1): void => {
        Object.defineProperty(component.map.imageElement, 'naturalWidth', {
            writable: true,
            configurable: true,
            value: widthDefault * multiplyBy,
        });
        Object.defineProperty(component.map.imageElement, 'naturalHeight', {
            writable: true,
            configurable: true,
            value: heightDefault * multiplyBy,
        });
    };

    const resizeImage = (size?: { width?: number; height?: number }): void => {
        const { width, height } = size ?? {};
        if (width) component.map.imageElement.style.width = `${width}px`;
        if (height) component.map.imageElement.style.height = `${height}px`;
        fixture.detectChanges();

        resizeCallbacks.forEach((cb) => cb([], {} as ResizeObserver));
        fixture.detectChanges();
    };

    const proportionalHeight = (width: number): number => Math.round((width * heightDefault) / widthDefault);
    //const proportionalWidth = (height: number): number => Math.round((height * widthDefault) / heightDefault);

    const originalSize: MapSize = {
        left: 0,
        top: 0,
        width: widthDefault,
        height: heightDefault,
        fullWidth: widthDefault,
        fullHeight: heightDefault,
    };

    const mockResizeObserver = (): void => {
        resizeCallbacks.clear();

        // Mock ResizeObserver to trigger layout changes synchronously in tests
        window.ResizeObserver = class {
            constructor(private readonly callback: ResizeObserverCallback) {
                resizeCallbacks.add(callback);
            }
            observe = jasmine.createSpy('observe');
            unobserve = jasmine.createSpy('unobserve');
            disconnect = jasmine.createSpy('disconnect').and.callFake(() => {
                resizeCallbacks.delete(this.callback);
            });
        };
    };

    beforeAll(() => (jasmine.DEFAULT_TIMEOUT_INTERVAL = 120000));

    beforeEach(() => {
        mockResizeObserver();

        TestBed.configureTestingModule({
            declarations: [ResponsiveImageMapTestComponent],
            imports: [CommonModule, A11yResponsiveImageMapsModule],
        }).compileComponents();

        fixture = TestBed.createComponent(ResponsiveImageMapTestComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.nativeElement.remove();
        fixture.destroy();
    });

    describe('The Map Directive', () => {
        describe('Initialize Data', () => {
            const emptyImageSize = { left: 0, top: 0, width: 0, height: 0, fullWidth: 0, fullHeight: 0 };
            const nonEmptyImageSize = {
                left: 0,
                top: 0,
                width: widthDefault,
                height: heightDefault,
                fullWidth: widthDefault,
                fullHeight: heightDefault,
            };

            it('should init normally when image, map and areas exist', () => {
                expect(component.map.imageSize).toEqual(emptyImageSize);
                loadImage();
                resizeImage();

                expect(component.map.imageSize).toEqual(nonEmptyImageSize);
            });

            it('should NOT init when there is NO image, then init when invoking "update()"', () => {
                loadExample('no-image');
                expect(component.map.imageElement).toBeUndefined();
                expect(component.map.imageSize).toEqual(emptyImageSize);

                component.showImageInNoImageExample = true;
                fixture.detectChanges();

                component.map.update();
                expect(component.map.imageElement).not.toBeUndefined();

                loadImage();
                resizeImage();

                expect(component.map.imageSize).toEqual(nonEmptyImageSize);
            });
        });

        describe('Destroy LifeCycle', () => {
            it('should stop (early return) when SSR', () => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                Object.defineProperty((component.map as any).service, 'isBrowser', {
                    writable: true,
                    configurable: true,
                    value: false,
                });
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnObserver = (component.map as any).resizeObserver.disconnect;

                fixture.destroy();

                expect(spyOnObserver).not.toHaveBeenCalled();
            });

            it('should disconnect from observer when directive gets destroyed', () => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnObserver = (component.map as any).resizeObserver.disconnect;

                fixture.destroy();

                expect(spyOnObserver).toHaveBeenCalledTimes(1);
            });
        });

        describe('Image Listeners', () => {
            describe('"load" listener', () => {
                it('should stop (early return) and NOT invoke "observeImage()" method when image has NOT loaded', () => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const spyOnObserveImage = spyOn(component.map as any, 'observeImage');

                    component.map.imageElement.dispatchEvent(new Event('load'));

                    expect(spyOnObserveImage).not.toHaveBeenCalled();
                });

                it('should invoke "observeImage()" method when image loads', () => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const spyOnObserveImage = spyOn(component.map as any, 'observeImage');

                    loadImage();
                    component.map.imageElement.dispatchEvent(new Event('load'));

                    expect(spyOnObserveImage).toHaveBeenCalledTimes(1);
                });
            });

            describe('"error" listener', () => {
                it('should disconnect from observer and reset data when error', () => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const spyOnServiceReset = spyOn((component.map as any).service, 'reset');
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const spyOnObserver = (component.map as any).resizeObserver.disconnect;

                    component.map.imageElement.dispatchEvent(new Event('error'));

                    expect(spyOnServiceReset).toHaveBeenCalledTimes(1);
                    expect(spyOnObserver).toHaveBeenCalledTimes(1);
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    expect((component.map as any).resizeObserver).toBeUndefined();
                });
            });
        });

        describe('Early Returns', () => {
            it('should stop (early return) and NOT save the image when map has no area elements', () => {
                loadExample('no-areas');
                expect(component.map.imageElement).toBeUndefined();
            });

            it('should stop (early return) observation when image has not loaded', () => {
                const spyOnSizeChanged = spyOn(component.map.sizeChanged, 'emit');
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdate = spyOn((component.map as any).service, 'update');

                resizeImage();

                expect(spyOnSizeChanged).not.toHaveBeenCalled();
                expect(spyOnUpdate).not.toHaveBeenCalled();
            });

            it('should stop (early return) observation when image has the same width & height than last time', () => {
                const spyOnSizeChanged = spyOn(component.map.sizeChanged, 'emit');
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdate = spyOn((component.map as any).service, 'update').and.callThrough();

                loadImage();
                resizeImage();

                expect(spyOnSizeChanged).toHaveBeenCalledTimes(1);
                expect(spyOnUpdate).toHaveBeenCalledTimes(1);
            });
        });

        describe('Getters', () => {
            it('should get the "nativeElement" (<map> element)', () => {
                expect(component.map.nativeElement.getAttribute('name')).toEqual('test-map');
            });

            it('should get the "scaleFactor"', () => {
                loadImage(2);
                resizeImage();
                expect(component.map.scaleFactor).toEqual({ width: 0.5, height: 0.5 });
            });

            it('should get the "imageSize"', () => {
                loadImage(2);
                resizeImage();
                expect(component.map.imageSize).toEqual({
                    fullWidth: widthDefault * 2,
                    fullHeight: heightDefault * 2,
                    width: widthDefault,
                    height: heightDefault,
                    top: 0,
                    left: 0,
                });
            });
        });

        describe('Warnings', () => {
            it('should throw warning when map has no image associated', () => {
                spyOn(console, 'warn');
                loadExample('no-image');

                expect(console.warn).toHaveBeenCalledWith(ERRORS.ERROR_NO_IMAGE(`[usemap="#test-map-error-no-image"]`));
            });

            it('should throw warning when map has more than one image with the same "usamap"', () => {
                spyOn(console, 'warn');
                loadExample('duplicated-image');

                expect(console.warn).toHaveBeenCalledWith(
                    ERRORS.ERROR_MORE_THAN_ONE_IMAGE_TAG(`[usemap="#test-map-error-duplicated-image"]`)
                );
            });
        });

        describe('Check the "sizeChanged" Output', () => {
            it('should emit the first time the image has been loaded from the directive', () => {
                const spyOnLoad = spyOn(component.map.sizeChanged, 'emit');
                loadImage();
                resizeImage();
                expect(spyOnLoad).toHaveBeenCalledWith(originalSize);
            });

            it('should emit when image resizes', () => {
                const spyOnResize = spyOn(component.map.sizeChanged, 'emit');

                loadImage();
                resizeImage();
                expect(spyOnResize).toHaveBeenCalledTimes(1);

                // Image was not resized, should not trigger `sizeChanged`.
                resizeImage();
                expect(spyOnResize).toHaveBeenCalledTimes(1);

                resizeImage({ width: 300 });
                expect(spyOnResize).toHaveBeenCalledWith({ ...originalSize, width: 300 });
                expect(spyOnResize).toHaveBeenCalledTimes(2);

                resizeImage({ height: 200 });
                expect(spyOnResize).toHaveBeenCalledWith({ ...originalSize, width: 300, height: 200 });
                expect(spyOnResize).toHaveBeenCalledTimes(3);
            });

            it('should emit when container resizes', () => {
                component.containImage = true;
                const spyOnResize = spyOn(component.map.sizeChanged, 'emit');

                loadImage();
                resizeImage();
                expect(spyOnResize).toHaveBeenCalledTimes(1);

                // Image was not resized, should not trigger `sizeChanged`.
                resizeImage();
                expect(spyOnResize).toHaveBeenCalledTimes(1);

                component.containImageWidth = 500;
                fixture.detectChanges();
                resizeImage();
                expect(spyOnResize).toHaveBeenCalledWith({
                    ...originalSize,
                    width: 500,
                    height: proportionalHeight(500),
                });
                expect(spyOnResize).toHaveBeenCalledTimes(2);
            });
        });

        it('should recalculate data and new areas when invoking "update()"', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const spyOnUpdate = spyOn((component.map as any).service, 'update');

            loadImage();
            resizeImage();

            expect(spyOnUpdate).toHaveBeenCalledTimes(1);
            expect(component.map.areas.length).toBe(3);

            component.addNewArea = true;
            fixture.detectChanges();

            component.map.update();

            expect(spyOnUpdate).toHaveBeenCalledTimes(2);
            expect(component.map.areas.length).toBe(4);
        });
    });

    describe('The Area Directive', () => {
        it('should create', () => {
            component.map.areas.forEach((area) => expect(area).toBeTruthy());
            expect(component.map.areas.length).toBe(3);
        });

        describe('Check the "areaChanged" Output', () => {
            it('should emit the first time the image has been loaded from the directive', () => {
                const spyOnOutputEmitAreaRect = spyOn(component.areaRect.areaChanged, 'emit');
                const spyOnOutputEmitAreaCircle = spyOn(component.areaCircle.areaChanged, 'emit');
                const spyOnOutputEmitAreaPoly = spyOn(component.areaPoly.areaChanged, 'emit');

                loadImage(2);
                resizeImage();

                expect(spyOnOutputEmitAreaRect).toHaveBeenCalledWith({ width: 15, height: 15, left: 10, top: 10 });
                expect(spyOnOutputEmitAreaCircle).toHaveBeenCalledWith({ width: 50, height: 50, left: 25, top: 75 });
                expect(spyOnOutputEmitAreaPoly).toHaveBeenCalledWith({ width: 60, height: 125, left: 50, top: 100 });
            });
        });

        describe('Check the "resetCoords()" Method', () => {
            it('should call it when image src throw error', () => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnResetCoordsAreaRect = spyOn(component.areaRect as any, 'resetCoords').and.callThrough();
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnResetCoordsAreaCircle = spyOn(component.areaCircle as any, 'resetCoords').and.callThrough();
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnResetCoordsAreaPoly = spyOn(component.areaPoly as any, 'resetCoords').and.callThrough();

                loadImage();
                resizeImage();

                expect(component.areaRect['newCoords']).not.toBeUndefined();
                expect(component.areaCircle['newCoords']).not.toBeUndefined();
                expect(component.areaPoly['newCoords']).not.toBeUndefined();

                component.map.imageElement.dispatchEvent(new Event('error'));

                expect(spyOnResetCoordsAreaRect).toHaveBeenCalled();
                expect(spyOnResetCoordsAreaCircle).toHaveBeenCalled();
                expect(spyOnResetCoordsAreaPoly).toHaveBeenCalled();

                expect(component.areaRect['newCoords']).toBeUndefined();
                expect(component.areaCircle['newCoords']).toBeUndefined();
                expect(component.areaPoly['newCoords']).toBeUndefined();
            });
        });

        describe('Check the "updateCoords()" Method', () => {
            it('should call it when image resizes', () => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdateCoordsAreaRect = spyOn(component.areaRect as any, 'updateCoords');
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdateCoordsAreaCircle = spyOn(component.areaCircle as any, 'updateCoords');
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdateCoordsAreaPoly = spyOn(component.areaPoly as any, 'updateCoords');

                loadImage();
                resizeImage();

                expect(spyOnUpdateCoordsAreaRect).toHaveBeenCalled();
                expect(spyOnUpdateCoordsAreaCircle).toHaveBeenCalled();
                expect(spyOnUpdateCoordsAreaPoly).toHaveBeenCalled();
            });

            it('should stop (early return) when no coords are assigned', () => {
                loadExample('no-coords');

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdateCoordsAreaRect = spyOn(component.areaRect as any, 'updateCoords').and.callThrough();
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdateCoordsAreaCircle = spyOn(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    component.areaCircle as any,
                    'updateCoords'
                ).and.callThrough();
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const spyOnUpdateCoordsAreaPoly = spyOn(component.areaPoly as any, 'updateCoords').and.callThrough();

                spyOn(console, 'warn');

                loadImage();
                resizeImage();

                expect(spyOnUpdateCoordsAreaRect).toHaveBeenCalled();
                expect(spyOnUpdateCoordsAreaCircle).toHaveBeenCalled();
                expect(spyOnUpdateCoordsAreaPoly).toHaveBeenCalled();

                expect(console.warn).toHaveBeenCalledWith(ERRORS.ERROR_AREA_WITHOUT_COORDS('test-map-error'));
            });
        });

        describe('Check the "numericCoords"', () => {
            it('should return the original "numericCoords" when image was not loaded', () => {
                component.map.areas.forEach(({ numericCoords }, idx) =>
                    expect(numericCoords).toEqual(coordsDefault[idx].split(',').map(Number))
                );
            });

            it('should return the "numericCoords" accordingly when image gets resized', () => {
                loadImage(2);
                resizeImage();
                component.map.areas.forEach(({ numericCoords }, idx) =>
                    expect(numericCoords).toEqual(coordsDefault[idx].split(',').map((coord) => +coord / 2))
                );
            });
        });

        it('should have the "coords" attribute correctly set when image gets resized', () => {
            loadImage(2);
            resizeImage();

            component.map.areas.forEach(({ nativeElement }, idx) => {
                const coords: string = coordsDefault[idx]
                    .split(',')
                    .map((coord) => +coord / 2)
                    .join(',');
                expect(nativeElement.getAttribute('coords')).toEqual(coords);
            });
        });

        describe('Check the "areaSize"', () => {
            it('should be initiated all at zero by default', () => {
                component.map.areas.forEach(({ areaSize }) =>
                    expect(areaSize).toEqual({ width: 0, height: 0, left: 0, top: 0 })
                );
            });

            it('should update accordingly when image loads', () => {
                loadImage(2);
                resizeImage();

                const areaSizeNew: AreaSize[] = [
                    { width: 15, height: 15, left: 10, top: 10 }, // rect
                    { width: 50, height: 50, left: 25, top: 75 }, // circle
                    { width: 60, height: 125, left: 50, top: 100 }, // poly
                ];

                component.map.areas.forEach(({ areaSize }, idx) => expect(areaSize).toEqual(areaSizeNew[idx]));
            });
        });

        describe('Check the "coords"', () => {
            it('should be initiated all with their defaults', () => {
                component.map.areas.forEach(({ coords }, idx) => expect(coords).toEqual(coordsDefault[idx]));
            });

            const imageSizeMultiplier: number[] = [2, 2.1, 7, 4, 1.5];

            imageSizeMultiplier.forEach((multiplier) => {
                const imageSize: string = `${widthDefault * multiplier}x${heightDefault * multiplier}`;
                it(`should update accordingly on an image size of "${imageSize}" when image loads`, () => {
                    loadImage(multiplier);
                    resizeImage();

                    component.map.areas.forEach(({ coords }, idx) => {
                        const coordsNew: string = coordsDefault[idx]
                            .split(',')
                            .map((coord) => Math.round(Number(coord) / multiplier))
                            .join(',');

                        expect(coords).toEqual(coordsNew);
                    });
                });
            });
        });

        describe('Check the "getBoundingClientRect()"', () => {
            it('should update accordingly when image changes position', () => {
                loadImage();

                component.map.imageElement.style.top = '20px';
                component.map.imageElement.style.left = '50px';

                component.map.areas.forEach((area, idx) => {
                    const coords = coordsDefault[idx].split(',').map(Number);
                    let currentTop: number;
                    let currentLeft: number;

                    if (area.shape === 'circle') {
                        // should subtract the radius
                        currentTop = coords[1] - coords[2];
                        currentLeft = coords[0] - coords[2];
                    } else {
                        currentTop = Math.min(...coords.filter((_, i) => i % 2 !== 0));
                        currentLeft = Math.min(...coords.filter((_, i) => i % 2 === 0));
                    }

                    const areaDOMRect: DOMRect = area.getBoundingClientRect();

                    expect(areaDOMRect.top).toEqual(currentTop + 20);
                    expect(areaDOMRect.left).toEqual(currentLeft + 50);
                });
            });
        });
    });

    describe('Server Side Render (SSR)', () => {
        beforeEach(() => {
            TestBed.resetTestingModule();
            TestBed.configureTestingModule({
                declarations: [ResponsiveImageMapTestComponent],
                imports: [A11yResponsiveImageMapsModule],
                providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
            }).compileComponents();

            fixture = TestBed.createComponent(ResponsiveImageMapTestComponent);
            component = fixture.componentInstance;
            fixture.detectChanges();
        });

        it('should stop (early return) and NOT save the image when map initializes', () => {
            expect(component.map.imageElement).toBeUndefined();
        });

        it('should stop (early return) when invoking "update()" method', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const spyOnInitMap = spyOn(component.map as any, 'initMap');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const spyOnServiceUpdate = spyOn((component.map as any).service, 'update');

            component.map.update();

            expect(spyOnInitMap).not.toHaveBeenCalled();
            expect(spyOnServiceUpdate).not.toHaveBeenCalled();
        });

        it('should stop (early return) and return an empty DOMRect when invoking area getBoundingClientRect() method', () => {
            const emptyDOMRect: DOMRect = new DOMRect();
            component.map.areas.forEach((area) => expect(area.getBoundingClientRect()).toEqual(emptyDOMRect));
        });

        it('should stop (early return) observation when "ResizeObserver" is undefined', () => {
            const originalResizeObserver = window.ResizeObserver;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).ResizeObserver = undefined;

            component.map['observeImage']();
            expect(component.map['resizeObserver']).toBeUndefined();

            // Restore mock
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).ResizeObserver = originalResizeObserver;
        });
    });
});
