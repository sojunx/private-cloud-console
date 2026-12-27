import { CopyButton } from "@/components/copy-button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function TraefikLabels({
  hostname,
  labels,
}: {
  hostname: string
  labels: string[]
}) {
  const yaml = ["labels:", ...labels.map((l) => `  - "${l}"`)].join("\n")
  return (
    <Card className="mt-4">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Traefik labels for {hostname}</CardTitle>
        <CopyButton text={yaml} />
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Paste these into the service in your docker-compose.yml.
        </p>
        <pre className="overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-xs leading-5">
          {yaml}
        </pre>
      </CardContent>
    </Card>
  )
}
