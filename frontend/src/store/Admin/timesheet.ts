import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { RootState } from '../store';

export interface Timesheet {
  id?: number;
  imageUrl?: string;
  uploadedBy?: string;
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



export const fetchTimesheets = createAsyncThunk<
  Timesheet[],
  void,
  { state: RootState }
>('timesheets/fetchTimesheets', async (_, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;
    const res = await axios.get('http://localhost:8080/admin/timesheets', {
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



export const addTimesheet = createAsyncThunk<
  void,
  File,
  { state: RootState }
>('timesheets/addTimesheet', async (file, { getState, rejectWithValue, dispatch }) => {
  try {
    const token = getState().auth.token;

    const formData = new FormData();
    formData.append('file', file);

    await axios.post('http://localhost:8080/admin/timesheets', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    await dispatch(fetchTimesheets());
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});



export const updateTimesheet = createAsyncThunk<
  void,
  { id: number; file: File },
  { state: RootState }
>('timesheets/updateTimesheet', async ({ id, file }, { getState, rejectWithValue, dispatch }) => {
  try {
    const token = getState().auth.token;

    const formData = new FormData();
    formData.append('file', file);

    await axios.put(`http://localhost:8080/admin/timesheets/${id}`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    await dispatch(fetchTimesheets());
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});



export const deleteTimesheet = createAsyncThunk<
  number,
  number,
  { state: RootState }
>('timesheets/deleteTimesheet', async (id, { getState, rejectWithValue, dispatch }) => {
  try {
    const token = getState().auth.token;

    await axios.delete(`http://localhost:8080/admin/timesheets/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    await dispatch(fetchTimesheets());
    return id;
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});



const timesheetSlice = createSlice({
  name: 'timesheets',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimesheets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTimesheets.fulfilled, (state, action) => {
        state.loading = false;
        state.timesheets = action.payload;
      })
      .addCase(fetchTimesheets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(addTimesheet.rejected, (state, action) => {
        state.error = action.payload as string | null;
      })
      .addCase(updateTimesheet.rejected, (state, action) => {
        state.error = action.payload as string | null;
      })
      .addCase(deleteTimesheet.rejected, (state, action) => {
        state.error = action.payload as string | null;
      });
  },
});

export default timesheetSlice.reducer;
