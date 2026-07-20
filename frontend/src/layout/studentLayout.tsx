import React, { useEffect } from 'react';
import StudentSidebar from '../student/sidebar/sidebar';
import { Outlet, useNavigate } from 'react-router-dom';



const StudentLayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (!token || role !== 'STUDENT') {
      navigate('/login/student', { replace: true });
    }
  }, [navigate]);

  return (
    <div style={{ display: 'flex' }}>
      <StudentSidebar />
      <main style={{ flex: 1, padding: '20px' }}>
        <Outlet />
      </main>
    </div>
  );
};
export default StudentLayout;