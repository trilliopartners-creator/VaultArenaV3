import { Outlet } from "react-router-dom";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";
import { QuickActionsPanel } from "../components/QuickActionsPanel";

export function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-950">
      <TopBar />
      <main className="pb-20 md:pb-8">
        <Outlet />
      </main>
      <BottomNav />
      <QuickActionsPanel />
    </div>
  );
}
