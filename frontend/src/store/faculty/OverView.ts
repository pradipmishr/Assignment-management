import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "../store";

interface AssignedSubject {
  code: string;
  name: string;
  semester: string;
}

interface TeacherOverviewData {
  name: string;
  email: string;
  role: string;
  totalSubjects: number;
  assignedClasses: string[];
  assignedSubjects: AssignedSubject[];
}

interface TeacherOverviewState {
  data: TeacherOverviewData | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// 🔹 Fetch teacher overview data
export const fetchTeacherOverview = createAsyncThunk<
  TeacherOverviewData,
  void,
  { state: RootState }
>("teacherOverview/fetchTeacherOverview", async (_, { getState }) => {
  const token = getState().auth.token;

  const response = await fetch("http://localhost:8080/teacher/overview", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }

  return await response.json();
});

const initialState: TeacherOverviewState = {
  data: null,
  status: "idle",
  error: null,
};

const teacherOverviewSlice = createSlice({
  name: "teacherOverview",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeacherOverview.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchTeacherOverview.fulfilled,
        (state, action: PayloadAction<TeacherOverviewData>) => {
          state.status = "succeeded";
          state.data = action.payload;
        }
      )
      .addCase(fetchTeacherOverview.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch teacher overview";
      });
  },
});

export default teacherOverviewSlice.reducer;
