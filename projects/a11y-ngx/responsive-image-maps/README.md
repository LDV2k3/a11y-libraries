# Responsive Image Maps

A responsive image map Angular directive that updates the areas' coordinates according to the image size.

It will manage all shapes (`rect`, `circle` and `poly`).

## Documentation & Live Examples

> Explore the API references, interactive configurations, and live examples on the official [Responsive Image Maps Showroom page](https://a11y-ngx.dev/responsive-image-maps).

![Angular support from version 14 up to version 22](https://img.shields.io/badge/Angular-v14_to_v22-darkgreen?logo=angular)

This library was generated with [Angular CLI](https://github.com/angular/angular-cli) version 14.2.0 to ensure compatibility with a wide range of Angular versions. It has been tested up to v22.

## Changelog

See the complete [changelog](https://github.com/LDV2k3/a11y-libraries/blob/master/projects/a11y-ngx/responsive-image-maps/CHANGELOG.md) for details on updates and breaking changes.

## Index

- [Installation](#installation)
- [Use](#use)
  - [The Map Directive](#the-map-directive)
    - [The Map public Properties, Getters and Methods](#map-directive-public-properties-getters-and-methods)
    - [The MapSize Type](#the-mapsize-type)
  - [The Area Directive](#the-area-directive)
    - [The Area public Properties, Getters and Methods](#area-directive-public-properties-getters-and-methods)
    - [The AreaSize Type](#the-areasize-type)

## Installation

1. Install npm package:

    `npm install @a11y-ngx/responsive-image-maps`

2. Import `A11yResponsiveImageMapsModule` into your module or standalone component:

    ```typescript
    import { A11yResponsiveImageMapsModule } from '@a11y-ngx/responsive-image-maps';

    @NgModule({
        declarations: [...],
        imports: [
            ...
            A11yResponsiveImageMapsModule,
        ],
    })
    export class AppModule { }
    ```

## Use

Add an image with a map in your template.

### The Map Directive

- The Map directive will pick any `<map>` tag with `[name]` attribute in it and search for the `<img>` with `[usemap]` matching that name.
- When the image has been loaded for the first time and on every resize, it will emit `sizeChanged`.
- When the main `<img>` resizes, all `<area>` elements will update their coordinates based on the new image size.
- The directive can be accessed using a template variable through the exported name of `responsiveImageMap`.
- The HTML `<map>` element can be reached through the `nativeElement` property.
- The HTML `<img>` element can be reached through the `imageElement` property.

#### Map Directive public Properties, Getters and Methods

| Property | Type | Returns | Description |
| :------- | :--- | :------ | :---------- |
| `sizeChanged` | `EventEmitter` | [`MapSize`](#the-mapsize-type) | Will emit the new image's size & position when page resize and it changes the width and height values |
| `areas` | `QueryList` | `ResponsiveImageAreaDirective` | To access all `<area>` children directives |
| `scaleFactor` | `get` | `{ width: number, height: number }` | The scale factor from the image's original full size and the resized size |
| `imageSize` | [`MapSize`](#the-mapsize-type) | `object` | To access all the values (size & position) from the main image |
| `nativeElement` | `get` | `HTMLMapElement` | To access the HTML `<map>` element |
| `imageElement` | `get` | `HTMLImageElement` | To access the HTML `<img>` element that the `<map>` is attached to |
| `update()` | `method` | `void` | Will update the image new values and all the `<area>`'s new coordinates accordingly |

#### The MapSize Type

| Property | Type | Description |
| :------- | :--: | :---------- |
| `top` | `number` | The image `DOMRect`'s top value |
| `left` | `number` | The image `DOMRect`'s left value |
| `width` | `number` | The image `DOMRect`'s width value |
| `height` | `number` | The image `DOMRect`'s height value |
| `fullWidth` | `number` | The image's original full width size (resized or not) |
| `fullHeight` | `number` | The image's original full height size (resized or not) |

### The Area Directive

- The Area directive will pick any `<area>` tag with `[shape]` and `[coords]` attributes.
- This directive will manage the area size (either relative to the image or to the viewport).
- Each directive can be accessed:
  - Using a template variable through the exported name of `responsiveImageArea`.
  - From the [Map directive](#the-map-directive) through the `areas` property, which will return a `QueryList<ResponsiveImageAreaDirective>`.
- The HTML `<area>` element can be reached through the `nativeElement` property.

#### Area Directive public Properties, Getters and Methods

| Property | Type | Returns | Description |
| :------- | :--- | :------ | :---------- |
| `shape` | `'rect'`, `'circle'` or `'poly'` | | The area's current `shape`. |
| `coords` | `get`/`set` | `string` | The area's current `coords`. |
| `numericCoords` | `get` | `number[]` | The area's current `coords` as an array of numbers. |
| `areaChanged` | `EventEmitter` | [`AreaSize`](#the-areasize-type) | Will emit the new AreaSize when the `coords` are updated |
| `areaSize` | [`AreaSize`](#the-areasize-type) | `object` | To access all the values (size & position) from the area (relative to the image) |
| `nativeElement` | `get` | `HTMLAreaElement` | To access the HTML `<area>` element |
| `getBoundingClientRect()` | `method` | `DOMRect` | To get the calculated position of the `<area>` element (relative to the viewport) |

#### The AreaSize Type

| Property | Type | Description |
| :------- | :--: | :---------- |
| `top` | `number` | The area's (relative to image) top value |
| `left` | `number` | The area's (relative to image) left value |
| `width` | `number` | The area's width value |
| `height` | `number` | The area's height value |
