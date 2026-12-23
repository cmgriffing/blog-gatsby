export const iconSizes = [48, 72, 96, 144, 192, 256, 384, 512]
export const iconPath = (size: number) => `icons/icon-${size}x${size}`

export const icons = iconSizes.map(size => ({
  src: `/${iconPath(size)}.png`,
  sizes: `${size}x${size}`,
  type: "image/png",
}))
