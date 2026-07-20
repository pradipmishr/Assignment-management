import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { RootState } from '../store';


export interface Teacher {
  id?: number;
  name: string;
  email: string;
  username: string;
  password?: string;
  teacherRole?: string;
  totalSubjects?: number;
  courseCodes?: string[];
}


interface TeacherState {
  teachers: Teacher[];
  loading: boolean;
  error: string | null;
}

const initialState: TeacherState = {
  teachers: [],
  loading: false,
  error: null,
};

export const fetchTeacher = createAsyncThunk<Teacher[], void, { state: RootState }>(
  'teachers/fetchTeacher',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const res = await axios.get('http://localhost:8080/admin/teachers', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

export const addTeacher = createAsyncThunk<Teacher, Teacher, { state: RootState }>(
  'teachers/addTeacher',
  async (teacher, { getState, rejectWithValue, dispatch }) => {
    try {
      const token = getState().auth.token;
      await axios.post('http://localhost:8080/admin/teachers/addTeacher', teacher, {
        headers: { Authorization: `Bearer ${token}` },
      });

      await dispatch(fetchTeacher());
      return teacher;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

export const updateTeacher = createAsyncThunk<
  Teacher,
  { id: number; updatedData: Teacher },
  { state: RootState }
>(
  'teachers/updateTeacher',
  async ({ id, updatedData }, { getState, rejectWithValue, dispatch }) => {
    try {
      const token = getState().auth.token;
      await axios.put(`http://localhost:8080/admin/teachers/updateTeacher/${id}`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      await dispatch(fetchTeacher());
      return updatedData;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);


export const deleteTeacher = createAsyncThunk<number, number, { state: RootState }>(
  'teachers/deleteTeacher',
  async (id, { getState, rejectWithValue, dispatch }) => {
    try {
      const token = getState().auth.token;
      await axios.delete(`http://localhost:8080/admin/teachers/deleteTeacher/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await dispatch(fetchTeacher());
      return id;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);


const teacherSlice = createSlice({
  name: 'teachers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeacher.fulfilled, (state, action) => {
        state.loading = false;
        state.teachers = action.payload;
      })
      .addCase(fetchTeacher.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(addTeacher.rejected, (state, action) => {
        state.error = action.payload as string | null;
      })
      .addCase(updateTeacher.rejected, (state, action) => {
        state.error = action.payload as string | null;
      })
      .addCase(deleteTeacher.rejected, (state, action) => {
        state.error = action.payload as string | null;
      });
  },
});

export default teacherSlice.reducer;
