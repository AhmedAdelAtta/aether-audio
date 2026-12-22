import { getProductById } from '@/data/products'

import Hero from '@/features/home/components/Hero/Hero'
import PerformanceStrip from '@/features/home/components/PerformanceStrip/PerformanceStrip'
import ProductStory from '@/features/home/components/ProductStory/ProductStory'
import ListeningExperience from '@/features/home/components/ListeningExperience/ListeningExperience'

export default function HomePage() {
  const flagship = getProductById('aether-one')

  if (!flagship) return null

  return (
    <>
      <Hero product={flagship} />

      <PerformanceStrip product={flagship} />

      <ProductStory />

      <ListeningExperience />
    </>
  )
}
