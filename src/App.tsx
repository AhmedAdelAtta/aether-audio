import { MotionConfig } from 'motion/react'
import { BrowserRouter } from 'react-router'

import AppRoutes from '@/app/router'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </MotionConfig>
  )
}
