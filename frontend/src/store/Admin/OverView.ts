import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "../store";

interface BatchOverview {
  index: string;
  batch: string;
  numberOfStudents: number;
}

interface OverviewData {
  totalStudents: number;
  totalTeachers: number;
  totalAdmin: number;
  username: string;
  batchOverview: BatchOverview[];
}

interface AdminOverviewState {
  data: OverviewData | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}


export const fetchOverview = createAsyncThunk<
  OverviewData,
  void,
  { state: RootState }
>("adminOverview/fetchOverview", async (_, { getState }) => {
  const token = (getState() as RootState).auth.token; 

  const response = await fetch("http://localhost:8080/admin/overview", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status}: ${response.statusText}`);
  }

  return await response.json();
});

const initialState: AdminOverviewState = {
  data: null,
  status: "idle",
  error: null,
};

const adminOverviewSlice = createSlice({
  name: "adminOverview",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOverview.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchOverview.fulfilled,
        (state, action: PayloadAction<OverviewData>) => {
          state.status = "succeeded";
          state.data = action.payload;
        }
      )
      .addCase(fetchOverview.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch overview";
      });
  },
});

export default adminOverviewSlice.reducer;
