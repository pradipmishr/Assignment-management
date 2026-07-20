
import React, { useEffect } from 'react';
import AdminSidebar from '../admin/sidebar/sidebar';
import { Outlet, useNavigate } from 'react-router-dom';

const AdminLayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    

    if (!token || role !== 'ADMIN') {
      navigate('/login/admin', { replace: true });
    }
  }, [navigate]);

  
  return (
    <div style={{ display: 'flex' }}>
      <AdminSidebar />
      <main style={{ flex: 1, padding: '20px' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;