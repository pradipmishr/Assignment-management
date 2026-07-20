import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "../store";

/* ===== Types ===== */

export interface StudentCourse {
  id: string;
  code: string;
  name: string;
  semester: string;
  teacherName?: string;
}

interface StudentCoursesState {
  data: StudentCourse[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

/* ===== Async Thunk ===== */

export const fetchStudentCourses = createAsyncThunk<
  StudentCourse[],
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

const initialState: StudentCoursesState = {
  data: [],
  status: "idle",
  error: null,
};

/* ===== Slice ===== */

const studentCoursesSlice = createSlice({
  name: "studentCourses",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentCourses.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchStudentCourses.fulfilled,
        (state, action: PayloadAction<StudentCourse[]>) => {
          state.status = "succeeded";
          state.data = action.payload;
        }
      )
      .addCase(fetchStudentCourses.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.error.message || "Failed to fetch student courses";
      });
  },
});

export default studentCoursesSlice.reducer;
