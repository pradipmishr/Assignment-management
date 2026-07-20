
export interface StudentOverview {
  studentId: number;
  name: string;
  rollNumber:number;
  semester:number;
  batch:string;
  enrolledCourses: number;
  completedAssignments: number;
  pendingAssignments: number;
  attendancePercentage?: number;
}
import { createSlice, createAsyncThunk, type PayloadAction, } from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";


interface StudentOverviewState {
  overview: StudentOverview | null;
  loading: boolean;
  error: string | null;
}

const initialState: StudentOverviewState = {
  overview: null,
  loading: false,
  error: null,
};

export const fetchStudentOverview = createAsyncThunk<
  StudentOverview,
  void,
  { state: RootState }
>(
  "studentOverview/fetch",
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.get(
        "http://localhost:8080/student/overview",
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

const studentOverviewSlice = createSlice({
  name: "studentOverview",
  initialState,
  reducers: {
    clearStudentOverview(state) {
      state.overview = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchStudentOverview.fulfilled,
        (state, action: PayloadAction<StudentOverview>) => {
          state.loading = false;
          state.overview = action.payload;
        }
      )
      .addCase(fetchStudentOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearStudentOverview } = studentOverviewSlice.actions;
export default studentOverviewSlice.reducer;
