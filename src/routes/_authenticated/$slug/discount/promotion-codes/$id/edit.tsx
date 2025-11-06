import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/$slug/discount/promotion-codes/$id/edit',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>Hello "/_authenticated/$slug/discount/promotion-codes/$id/edit"!</div>
  )
}
