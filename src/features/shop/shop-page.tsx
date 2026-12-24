import { PageLayout } from '@/app/page-layout'
import { Button } from '@/components/ui/button'
import { mockShopItems } from '@/mocks/game'

export function ShopPage() {
  return (
    <PageLayout title="Shop">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockShopItems.map((item) => (
          <li key={item.id} className="flex flex-col gap-4 rounded-lg border p-4">
            <div aria-hidden className="h-32 rounded-md bg-muted" />
            <div>
              <h2 className="font-medium">{item.name}</h2>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
            <Button disabled className="h-11">
              Buy for ${item.price}
            </Button>
          </li>
        ))}
      </ul>
    </PageLayout>
  )
}
