import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";

export interface Event {
  id?: number;
  title: string;
  description: string;
  imageUrl?: string;
  createdByName?: string;
  createdAt?: string;
}
export interface EditEventPayload {
  id: number;
  title: string;
  description: string;
  image?: File | null;
}

export interface AddEventPayload {
  title: string;
  description: string;
  image: File;
}

interface EventState {
  events: Event[];
  loading: boolean;
  error: string | null;
}

const initialState: EventState = {
  events: [],
  loading: false,
  error: null,
};

export const fetchEvents = createAsyncThunk<
  Event[],
  void,
  { state: RootState }
>("events/fetchEvents", async (_, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;
    const res = await axios.get("http://localhost:8080/student/events", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});

const eventSlice = createSlice({
  name: "studentEvents",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchEvents.fulfilled,
        (state, action: PayloadAction<Event[]>) => {
          state.loading = false;
          state.events = action.payload;
        }
      )
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });
  },
});

export default eventSlice.reducer;
