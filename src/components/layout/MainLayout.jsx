import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { RoleSwitcherBar } from './RoleSwitcherBar';

export const MainLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#F8F8F8]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <RoleSwitcherBar />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

