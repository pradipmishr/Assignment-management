import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "../store";

/* ===== Types ===== */

export interface Course {
  id: number;
  code: string;
  name: string;
  description?: string;
  semester:number;
}



/* ===== Async Thunk ===== */

export const fetchStudentCourses = createAsyncThunk<
  Course[],
  void,
  { state: RootState }
>("studentCourses/fetchStudentCourses", async (_, { getState }) => {
  const token = getState().auth.token;

  const response = await fetch("http://localhost:8080/student/courses", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }

  return await response.json();
});

/* ===== Initial State ===== */

// const initialState: StudentCoursesState = {
//   data: [],
//   status: "idle",
//   error: null,
// };
interface StudentCourseState {
  courses: Course[];
  loading: boolean;
  error: string | null;
}

const initialState: StudentCourseState = {
  courses: [],
  loading: false,
  error: null,
};

/* ===== Slice ===== */

const studentCoursesSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchStudentCourses.fulfilled,
        (state, action: PayloadAction<Course[]>) => {
          state.loading = false;
          state.courses = action.payload;
        }
      )
      .addCase(fetchStudentCourses.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.error.message || "Failed to fetch student courses";
      });
  },
});

export default studentCoursesSlice.reducer;
