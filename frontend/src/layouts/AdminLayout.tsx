import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Sidebar from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';

export interface AdminOutletContext {
  searchQuery: string;
}

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { pathname } = useLocation();

  useEffect(() => {
    setSearchQuery('');
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-[#f4f6fa]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="min-w-0 flex-1 p-6">
          <Outlet context={{ searchQuery } satisfies AdminOutletContext} />
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default AdminLayout;
