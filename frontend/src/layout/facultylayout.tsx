import { useEffect } from 'react';
import FacultySidebar from '../faculty/sidebar/sidebar';
import { Outlet, useNavigate } from 'react-router-dom';


const FacultyLayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (!token || (role !== 'FACULTY' && role !== 'TEACHER')) {
      navigate('/login/faculty', { replace: true });
    }
  }, [navigate]);

  return (
    <div style={{ display: 'flex' }}>
      <FacultySidebar />
      <main style={{ flex: 1, padding: '20px' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default FacultyLayout; 