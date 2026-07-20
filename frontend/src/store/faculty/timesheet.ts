import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";



export interface Timesheet {
  id: number;
  imageUrl: string;
  createdAt?: string;
}

interface TimesheetState {
  timesheets: Timesheet[];
  loading: boolean;
  error: string | null;
}

const initialState: TimesheetState = {
  timesheets: [],
  loading: false,
  error: null,
};



export const fetchStudentTimesheets = createAsyncThunk<
  Timesheet[],
  void,
  { state: RootState }
>("timesheets/fetchStudentTimesheets", async (_, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;

    const res = await axios.get(
      "http://localhost:8080/teacher/timesheets",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});


const timesheetSlice = createSlice({
  name: "teacherTimesheets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentTimesheets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchStudentTimesheets.fulfilled,
        (state, action: PayloadAction<Timesheet[]>) => {
          state.loading = false;
          state.timesheets = action.payload;
        }
      )
      .addCase(fetchStudentTimesheets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });
  },
});

export default timesheetSlice.reducer;

/* =======================
   Selectors (optional)
======================= */

export const selectTimesheets = (state: RootState) =>
  state.timesheets.timesheets;

export const selectTimesheetsLoading = (state: RootState) =>
  state.timesheets.loading;

export const selectTimesheetsError = (state: RootState) =>
  state.timesheets.error;
