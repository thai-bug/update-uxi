import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/$slug/online-store/themes/$code/edit/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>Hello "/_authenticated/$slug/online-store/themes/$code/edit/"!</div>
  )
}
