const formatConsoleMsg = (msg: string): string => msg.replace(/ {2,}/g, '');

export const libName: string = 'A11y Responsive Image Map';

export const ERROR_NO_IMAGE = (useMap: string): string => {
    const msg: string = `
        ${libName}:
        There's no <img> tag with attribute ${useMap}.
    `;
    return formatConsoleMsg(msg);
};

export const ERROR_MORE_THAN_ONE_IMAGE_TAG = (useMap: string): string => {
    const msg: string = `
        ${libName}:
        There's more than one <img> tag with ${useMap}.
    `;
    return formatConsoleMsg(msg);
};

export const ERROR_AREA_WITHOUT_COORDS = (mapName: string): string => {
    const msg: string = `
        ${libName}:
        Unable to get the coordinates for the <area> element in the map "#${mapName}".
    `;
    return formatConsoleMsg(msg);
};
