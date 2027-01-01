// Crops the image to a centered square and returns a data URL for upload.
export async function createSquareAvatarDataUrl(file, outputSize = 512) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file.');
  }

  const sourceUrl = await fileToDataUrl(file);
  const image = await loadImage(sourceUrl);

  const side = Math.min(image.width, image.height);
  const offsetX = Math.floor((image.width - side) / 2);
  const offsetY = Math.floor((image.height - side) / 2);

  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, offsetX, offsetY, side, side, 0, 0, outputSize, outputSize);

  return canvas.toDataURL('image/jpeg', 0.9);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Unable to read the selected image file.'));

    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to load image for processing.'));

    image.src = src;
  });
}
