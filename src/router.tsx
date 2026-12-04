import { lazy, Suspense, useLayoutEffect } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router'
import { useStudioStore, type ActiveView } from './store/useStudioStore'
import { HomePage } from './ui/HomePage'
import { RouteFallback } from './ui/RouteFallback'

const StyleWizard = lazy(() => import('./ui/wizard/StyleWizard').then(module => ({ default: module.StyleWizard })))
const StudioRoute = lazy(() => import('./ui/studio/StudioRoute'))
const DocsPage = lazy(() => import('./ui/DocsPage').then(module => ({ default: module.DocsPage })))

function routeView(pathname: string): ActiveView {
  if (pathname === '/new') return 'wizard'
  if (pathname === '/docs') return 'docs'
  if (pathname.startsWith('/studio/')) return 'studio'
  return 'home'
}

function RouteViewSync() {
  const { pathname } = useLocation()
  const setView = useStudioStore(state => state.setView)
  useLayoutEffect(() => { setView(routeView(pathname)) }, [pathname, setView])
  return <Suspense fallback={<RouteFallback />}><Outlet /></Suspense>
}

const router = createBrowserRouter([{
  path: '/', element: <RouteViewSync />, errorElement: <RouteFallback />,
  children: [
    { index: true, element: <HomePage /> },
    { path: 'new', element: <StyleWizard /> },
    { path: 'studio/:projectId', element: <StudioRoute /> },
    { path: 'docs', element: <DocsPage /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
}])

export function AppRouter() { return <RouterProvider router={router} /> }
