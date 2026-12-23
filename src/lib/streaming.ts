import { parse } from "csv-parse/sync"

export function streamingMetrics(csv: string) {
  const rows = parse<Record<string, string>>(csv, {
    columns: true,
    bom: true,
    trim: true,
    skip_empty_lines: true,
  })
  if (!rows.length) throw new Error("The monthly Twitch export has no data")

  function total(column: string) {
    return rows.reduce((sum, row) => {
      const value = Number(row[column])
      if (!row[column] || !Number.isFinite(value)) {
        throw new Error(
          `Invalid or missing "${column}" in the monthly Twitch export`,
        )
      }
      return sum + value
    }, 0)
  }

  return {
    monthlyViews: total("Live Views").toFixed(0),
    averageViewers: (total("Average Viewers") / rows.length).toFixed(2),
    // The original page estimates a daily average using 30 days per month.
    dailyUnique: (total("Unique Viewers") / rows.length / 30).toFixed(0),
  }
}
