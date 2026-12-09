import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProjectProvider } from './context/ProjectContext'
import { LocaleProvider, useLocale } from './i18n/LocaleContext'
import { AiDesignPage } from './pages/AiDesignPage'
import { AiToolPage } from './pages/AiToolPage'
import { FloorPlanPage } from './pages/FloorPlanPage'
import { Home } from './pages/Home'
import { InstallLanguagePage } from './pages/InstallLanguagePage'
import { MaterialsPage } from './pages/MaterialsPage'
import { MerchantPage } from './pages/MerchantPage'
import { RendersPage } from './pages/RendersPage'
import { Scan } from './pages/Scan'
import { SpacePage } from './pages/SpacePage'
import { StudioPage } from './pages/StudioPage'

function AppRoutes() {
  const { languageChosen } = useLocale()

  if (!languageChosen) {
    return (
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<InstallLanguagePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="ai" element={<AiDesignPage />} />
        <Route path="ai/:toolId" element={<AiToolPage />} />
        <Route path="scan" element={<Scan />} />
        <Route path="floorplan" element={<FloorPlanPage />} />
        <Route path="space" element={<SpacePage />} />
        <Route path="studio" element={<StudioPage />} />
        <Route path="renders" element={<RendersPage />} />
        <Route path="materials/:renderId" element={<MaterialsPage />} />
        <Route
          path="materials/:renderId/merchant/:merchantId"
          element={<MerchantPage />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <LocaleProvider>
      <ProjectProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ProjectProvider>
    </LocaleProvider>
  )
}
