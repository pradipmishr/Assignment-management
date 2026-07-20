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
    const res = await axios.get("http://localhost:8080/admin/events", {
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

export const editEvent = createAsyncThunk<
  Event,
  EditEventPayload,
  { state: RootState }
>(
  "events/editEvent",
  async ({ id, title, description, image }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      if (image) formData.append("image", image);

      const res = await axios.put(
        `http://localhost:8080/admin/events/${id}`,
        
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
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
  }
);

export const addEvent = createAsyncThunk<
  Event,
  AddEventPayload,
  { state: RootState }
>(
  "events/addEvent",
  async ({ title, description, image }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("image", image);

      const res = await axios.post(
        "http://localhost:8080/admin/addEvents",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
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
  }
);
export const deleteEvent = createAsyncThunk<
  number,
  number,
  { state: RootState }
>(
  "events/deleteEvent",
  async (id, { getState, rejectWithValue, dispatch }) => {
    try {
      const token = getState().auth.token;

      await axios.delete(
        `http://localhost:8080/admin/events/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );


      await dispatch(fetchEvents());
      return id;
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

const eventSlice = createSlice({
  name: "events",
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
      })

      .addCase(addEvent.pending, (state) => {
        state.loading = true;
      })
      .addCase(addEvent.fulfilled, (state, action: PayloadAction<Event>) => {
        state.loading = false;
        state.events.unshift(action.payload);
      })
      .addCase(addEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(editEvent.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.events.findIndex((e) => e.id === action.payload.id);
        if (index !== -1) {
          state.events[index] = action.payload;
        }
      })
       .addCase(deleteEvent.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteEvent.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });
  },
});

export default eventSlice.reducer;
