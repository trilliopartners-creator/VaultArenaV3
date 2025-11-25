import { BrowserRouter, Routes, Route } from "react-router-dom";
import { VaultProvider } from "./state/VaultContext";
import { AuthProvider } from "./hooks/useAuth";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { MainLayout } from "./layout/MainLayout";
import { HomePage } from "./pages/HomePage";
import { ConnexionPage } from "./pages/ConnexionPage";
import { InscriptionPage } from "./pages/InscriptionPage";
import { EspaceMembrePage } from "./pages/EspaceMembrePage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { ArenaPage } from "./pages/ArenaPage";
import { ClassementPage } from "./pages/ClassementPage";
import { MembresPage } from "./pages/MembresPage";
import { ProfilPage } from "./pages/ProfilPage";
import { PrimePage } from "./pages/PrimePage";
import { ReglesPage } from "./pages/ReglesPage";
import { VideoPage } from "./pages/VideoPage";
import { GaleriePage } from "./pages/GaleriePage";
import { AdminPage } from "./pages/AdminPage";
import { CreatorPage } from "./pages/CreatorPage";
import { MemberProfilePage } from "./pages/MemberProfilePage";
import { ShopPage } from "./pages/ShopPage";
import { MissionsPage } from "./pages/MissionsPage";
import { AffiliationPage } from "./pages/AffiliationPage";

function App() {
  return (
    <AuthProvider>
      <VaultProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/connexion" element={<ConnexionPage />} />
            <Route path="/inscription" element={<InscriptionPage />} />
            <Route path="/onboarding" element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            } />

            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/regles" element={<ReglesPage />} />
              <Route path="/espace-membre" element={
                <ProtectedRoute>
                  <EspaceMembrePage />
                </ProtectedRoute>
              } />

              <Route path="/arena" element={
                <ProtectedRoute>
                  <ArenaPage />
                </ProtectedRoute>
              } />
              <Route path="/classement" element={
                <ProtectedRoute>
                  <ClassementPage />
                </ProtectedRoute>
              } />
              <Route path="/membres" element={
                <ProtectedRoute>
                  <MembresPage />
                </ProtectedRoute>
              } />
              <Route path="/membre/:memberId" element={
                <ProtectedRoute>
                  <MemberProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/profil" element={
                <ProtectedRoute>
                  <ProfilPage />
                </ProtectedRoute>
              } />
              <Route path="/prime" element={
                <ProtectedRoute>
                  <PrimePage />
                </ProtectedRoute>
              } />
              <Route path="/video" element={
                <ProtectedRoute>
                  <VideoPage />
                </ProtectedRoute>
              } />
              <Route path="/galerie" element={
                <ProtectedRoute>
                  <GaleriePage />
                </ProtectedRoute>
              } />
              <Route path="/creator" element={
                <ProtectedRoute>
                  <CreatorPage />
                </ProtectedRoute>
              } />
              <Route path="/shop" element={
                <ProtectedRoute>
                  <ShopPage />
                </ProtectedRoute>
              } />
              <Route path="/missions" element={
                <ProtectedRoute>
                  <MissionsPage />
                </ProtectedRoute>
              } />
              <Route path="/affiliation" element={
                <ProtectedRoute>
                  <AffiliationPage />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin>
                  <AdminPage />
                </ProtectedRoute>
              } />
            </Route>
          </Routes>
        </BrowserRouter>
      </VaultProvider>
    </AuthProvider>
  );
}

export default App;
