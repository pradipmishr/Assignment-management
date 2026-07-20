import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";

export interface Course {
  id: number;
  code: string;
  name: string;
  description?: string;
  semester:number;
}
export const fetchTeacherCourses = createAsyncThunk<
  Course[],
  void,
  { state: RootState }
>(
  "teacherCourses/fetchAll",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.get(
        "http://localhost:8080/teacher/courses",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return res.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(
          err.response?.data?.message || err.message
        );
      }
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

interface TeacherCourseState {
  courses: Course[];
  loading: boolean;
  error: string | null;
}

const initialState: TeacherCourseState = {
  courses: [],
  loading: false,
  error: null,
};

const teacherCourseSlice = createSlice({
  name: "teacherCourses",
  initialState,
  reducers: {
    clearCourses(state) {
      state.courses = [];
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeacherCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchTeacherCourses.fulfilled,
        (state, action: PayloadAction<Course[]>) => {
          state.loading = false;
          state.courses = action.payload;
        }
      )
      .addCase(fetchTeacherCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });
  },
});

export const { clearCourses, clearError } = teacherCourseSlice.actions;
export default teacherCourseSlice.reducer;

