import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { ConfirmModal } from './ConfirmModal';
import { Header, MobileTopBar } from './Header';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F4F7FB]">
      <ConfirmModal />

      <MobileTopBar onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)} />

      <Sidebar mobileOpen={mobileSidebarOpen} onCloseMobile={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-8">
        <Header />

        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </div>
      </main>

      <MobileNav onOpenDrawer={() => setMobileSidebarOpen(true)} />
    </div>
  );
}
