import type { APIRoute } from "astro"
import sharp from "sharp"
import { iconPath, iconSizes } from "../config/icons"

export function getStaticPaths() {
  return [
    { params: { icon: "favicon-32x32" }, props: { size: 32 } },
    ...iconSizes.map(size => ({
      params: { icon: iconPath(size) },
      props: { size },
    })),
  ]
}

export const GET: APIRoute = async ({ props }) => {
  const png = await sharp("src/images/logo.png")
    .resize(props.size)
    .png()
    .toBuffer()
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  })
}
