
import { createBrowserRouter, Navigate } from 'react-router-dom';
import React from 'react';


import StudentLayout from '../layout/studentLayout';
import FacultyLayout from '../layout/facultylayout';
import AdminLayout from '../layout/adminLayout';

import StudentLogin from '../page/Login/Student_login';
import FacultyLogin from '../page/Login/Faculty_Login';
import AdminLogin from '../admin/auth/Admin_Login';

import StudentOverview from '../student/overview/overview';
import FacultyOverview from '../faculty/overview/overview';
import AdminOverview from '../admin/overview/overview';
import RootLayout from '../layout/ RootLayout';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />, 
    children: [
      { index: true, element: <Navigate to="/login/student" replace /> },
      { path: 'login/student', element: <StudentLogin /> },
      { path: 'login/faculty', element: <FacultyLogin /> },
      { path: 'login/admin', element: <AdminLogin /> }, 
    ],
  },
  {
    path: '/student',
    element: <StudentLayout />,
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: 'overview', element: <StudentOverview /> },
      {
        path: 'event',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../student/event/event')))}
          </React.Suspense>
        )
      },
      {
        path: 'assignments/:courseId',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../student/assigmanet/assigmanet')))}
          </React.Suspense>
        )
      },
      {
        path: 'studymaterial/:courseId',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../student/studymaterials/index')))}
          </React.Suspense>
        )
      },
       
       {
        path: 'courses',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../student/courses/index')))}
          </React.Suspense>
        )
      },
      {
        path: 'timesheet',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../student/timesheet/timesheet')))}
          </React.Suspense>
        )
      },
    ],
  },
  {
    path: '/faculty',
    element: <FacultyLayout />,
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: 'overview', element: <FacultyOverview /> },
      {
        path: 'student',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../faculty/Student/student')))}
          </React.Suspense>
        )
      },

      {
        path: 'event',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../faculty/event/event')))}
          </React.Suspense>
        )
      },
      {
        path: 'assignment/:courseId',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../faculty/Assigment/Assignment')))}
          </React.Suspense>
        )
      },
      {
        path: 'studymaterials/:courseId',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../faculty/studymaterials/index')))}
          </React.Suspense>
        )
      },
       {
        path: 'courses',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../faculty/course/index')))}
          </React.Suspense>
        )
      },
       {
        path: 'timesheet',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../faculty/timesheet/timesheet')))}
          </React.Suspense>
        )
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,  
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: 'overview', element: <AdminOverview /> },
      {
        path: 'student',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../admin/student page/student')))}
          </React.Suspense>
        )
      },
      {
        path: 'teacher',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../admin/Teacher/teacher')))}
          </React.Suspense>
        )
      },
      {
        path: 'event',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../admin/event/event')))}
          </React.Suspense>
        )
      },
      {
        path: 'timesheet',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../admin/timesheet/timesheet')))}
          </React.Suspense>
        )
      },
        {
        path: 'admin',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../admin/newadmin/addadmin')))}
          </React.Suspense>
        )
      },
        {
        path: 'assignment',
        element: (
          <React.Suspense fallback={<div>Loading...</div>}>
            {React.createElement(React.lazy(() => import('../admin/assigment/assigmant')))}
          </React.Suspense>
        )
      }
    ],
  },
]);

export default router;