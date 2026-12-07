import QRCode from 'qrcode';

const quietZone = 4;

export function createMatrix(payload) {
  return QRCode.create(payload, { errorCorrectionLevel: 'Q' }).modules;
}

export function drawSvg(matrix, { foreground, background, shape }, pixels) {
  const extent = matrix.size + 2 * quietZone;
  const squarePath = [];
  const customModules = [];

  for (let row = 0; row < matrix.size; row += 1) {
    for (let column = 0; column < matrix.size; column += 1) {
      if (!matrix.get(row, column)) continue;
      const x = column + quietZone;
      const y = row + quietZone;

      if (shape === 'square' || matrix.isReserved(row, column)) {
        squarePath.push(`M${x} ${y}h1v1h-1z`);
      } else if (shape === 'soft') {
        customModules.push(`<rect x="${x}" y="${y}" width="1" height="1" rx=".28"/>`);
      } else {
        customModules.push(`<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".42"/>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="0 0 ${extent} ${extent}" aria-hidden="true" focusable="false"><rect width="${extent}" height="${extent}" fill="${background}"/><g fill="${foreground}"><path shape-rendering="crispEdges" d="${squarePath.join('')}"/>${customModules.join('')}</g></svg>`;
}

function luminance(hex) {
  const [red, green, blue] = hex.slice(1).match(/../g).map(channel => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function measureContrast({ foreground, background }) {
  const ratio = (luminance(background) + 0.05) / (luminance(foreground) + 0.05);
  return { ratio: Math.max(ratio, 1 / ratio), readable: ratio >= 4.5, inverted: ratio < 1 };
}

export function hasContrast(style) {
  return measureContrast(style).readable;
}

export async function createPng(svg, pixels) {
  const image = new Image();
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));

  try {
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = pixels;
    canvas.height = pixels;
    canvas.getContext('2d').drawImage(image, 0, 0);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('PNG export failed.');
    return png;
  } finally {
    URL.revokeObjectURL(source);
  }
}
