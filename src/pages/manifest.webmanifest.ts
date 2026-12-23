import { icons } from "../config/icons"

export function GET() {
  return Response.json({
    name: "chris-griffing",
    short_name: "chris-griffing",
    start_url: "/",
    background_color: "#663399",
    theme_color: "#663399",
    display: "minimal-ui",
    icons,
  })
}
