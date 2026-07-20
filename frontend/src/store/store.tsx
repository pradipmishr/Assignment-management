import { configureStore } from "@reduxjs/toolkit";
import authReducer from './Login/AdminloginSlice';
import studentteacher from "./Login/loginSlice"
import adminOverview from "./Admin/OverView"
import students from "./Admin/student"
import teachers from "./Admin/teacher"
import teacherOverview from "./faculty/OverView"
import teacherstudents from "./faculty/student"
import events from "./Admin/event"
import timesheets from "./Admin/timesheet"
import facultyevents from "./faculty/event"
import studentEvents from "./student/event"
import assignments from "./student/assigment"
import teacherAssignments from './faculty/Assigment'
import studentOverview from "./student/overview"
import admin from "./Admin/addAdmin"
import submissions from "./Admin/assigement"
import studentTimesheets from "./student/timesheet"
import teacherTimesheets from "./faculty/timesheet"
import studentCourses from "./student/course"
import teacherCourses from "./faculty/coueses"
import courses from "./student/courses"
import teacherStudyMaterials from  "./faculty/studymaterial"
import studentStudyMaterials from "./student/studymaterial"
export const store = configureStore({
  reducer: {
    auth: authReducer,
    authstudentfaculty:studentteacher,
    adminOverview:adminOverview,
    students:students,
    teachers:teachers,
    teacherOverview:teacherOverview,
    teacherstudents:teacherstudents,
    events:events,
    timesheets:timesheets,
    facultyevents:facultyevents,
    studentEvents:studentEvents,
    assignments:assignments,
    teacherAssignments:teacherAssignments,
    studentOverview:studentOverview,
    admin:admin,
    submissions:submissions,
    studentTimesheets:studentTimesheets,
    teacherTimesheets:teacherTimesheets,
    studentCourses:studentCourses,
    teacherCourses:teacherCourses,
    courses:courses,
    teacherStudyMaterials:teacherStudyMaterials,
    studentStudyMaterials:studentStudyMaterials

  },
});
export type AppDispatch=typeof store.dispatch
export type RootState=ReturnType<typeof store.getState>

