import { Toaster } from 'react-hot-toast'

import { AppProviders } from '@/app/providers/AppProviders'
import { AppRouter } from '@/app/routes/AppRouter'

export const App = () => {
  return (
    <AppProviders>
      <AppRouter />
      <Toaster position="top-center" />
    </AppProviders>
  )
}

export default App
