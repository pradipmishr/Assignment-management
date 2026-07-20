import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";

export interface Admin {
  username: string;
  name: string;
  email: string;
  password?: string;
  id?: number;
}

interface AdminState {
  admins: Admin[];
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

const initialState: AdminState = {
  admins: [],
  loading: false,
  error: null,
  successMessage: null,
};

export const addAdmin = createAsyncThunk<
  Admin,
  { username: string; name: string; email: string; password: string },
  { state: RootState }
>("admin/addAdmin", async (payload, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;

    const res = await axios.post(
      "http://localhost:8080/admin/addAdmin",
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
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
export const fetchAdmins = createAsyncThunk<
  Admin[], // return type
  void, // no payload
  { state: RootState }
>("admin/fetchAdmins", async (_, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;

    const res = await axios.get("http://localhost:8080/admin/admins", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data; // should be Admin[]
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});

export const updateAdmin = createAsyncThunk<
  Admin, // response
  { id: number; data: Partial<Admin> }, // accept ALL fields
  { state: RootState }
>("admin/updateAdmin", async ({ id, data }, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;

    const res = await axios.put(
      `http://localhost:8080/admin/admins/${id}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return res.data;
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    return rejectWithValue("Failed to update admin");
  }
});

export const deleteAdmin = createAsyncThunk<
  number, // return deleted admin ID
  number, // payload = admin ID
  { state: RootState }
>("admin/deleteAdmin", async (id, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;

    await axios.delete(`http://localhost:8080/admin/admins/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return id;
  } catch (err: unknown) {
    if (axios.isAxiosError(err))
      return rejectWithValue(err.response?.data?.message || err.message);
    return rejectWithValue("Failed to delete admin");
  }
});

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearSuccess(state) {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(addAdmin.fulfilled, (state, action: PayloadAction<Admin>) => {
        state.loading = false;
        state.admins.push(action.payload);
        state.successMessage = "Admin added successfully!";
      })
      .addCase(addAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAdmins.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAdmins.fulfilled,
        (state, action: PayloadAction<Admin[]>) => {
          state.loading = false;
          state.admins = action.payload;
        }
      )
      .addCase(fetchAdmins.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateAdmin.fulfilled, (state, action) => {
        const index = state.admins.findIndex(
          (admin) => admin.id === action.payload.id
        );

        if (index !== -1) {
          state.admins[index] = action.payload;
        }

        state.successMessage = "Admin updated successfully!";
      })

      .addCase(deleteAdmin.fulfilled, (state, action) => {
        state.admins = state.admins.filter((a) => a.id !== action.payload);
        state.successMessage = "Admin deleted successfully!";
      });
  },
});

export const { clearError, clearSuccess } = adminSlice.actions;
export default adminSlice.reducer;
