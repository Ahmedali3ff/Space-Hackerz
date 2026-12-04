import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/app/router'
import { GlobalProviders } from '@/app/providers/GlobalProviders'

// Vite exposes the configured base as BASE_URL ('/' by default, '/sub/path/' when
// VITE_BASE_PATH is set). React Router needs the same prefix without a trailing slash.
const baseUrl = import.meta.env.BASE_URL
const routerBasename = baseUrl === '/' ? '/' : baseUrl.replace(/\/$/, '')

export default function App(): JSX.Element {
  return (
    <GlobalProviders>
      <BrowserRouter basename={routerBasename} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppRouter />
      </BrowserRouter>
    </GlobalProviders>
  )
}
