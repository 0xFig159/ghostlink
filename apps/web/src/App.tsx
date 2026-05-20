import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/app-shell";
import { useRealtime } from "./hooks/use-realtime";

const HomePage = lazy(() => import("./routes/home").then((module) => ({ default: module.HomePage })));
const RelationshipsPage = lazy(() => import("./routes/relationships").then((module) => ({ default: module.RelationshipsPage })));
const GroupsPage = lazy(() => import("./routes/groups").then((module) => ({ default: module.GroupsPage })));
const ProofsPage = lazy(() => import("./routes/proofs").then((module) => ({ default: module.ProofsPage })));
const ProfilePage = lazy(() => import("./routes/profile").then((module) => ({ default: module.ProfilePage })));

export function App() {
  useRealtime();
  return (
    <AppShell>
      <Suspense fallback={<div className="rounded-ui border border-line bg-panel p-6 text-sm text-muted">Loading GhostLink surface...</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/relationships" element={<RelationshipsPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/proofs" element={<ProofsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
