

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { RootState } from '../store';

export interface Student {
  id?: number;
  name: string;
  email: string;
  username: string;
  password?: string;
  rollNo: string;
  batch: string;
  semester: string;
}

interface StudentState {
  students: Student[];
  loading: boolean;
  error: string | null;
}

const initialState: StudentState = {
  students: [],
  loading: false,
  error: null,
};

export const fetchStudents = createAsyncThunk<Student[], void, { state: RootState }>(
  'students/fetchStudents',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const res = await axios.get('http://localhost:8080/admin/students', {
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

export const addStudent = createAsyncThunk<Student, Student, { state: RootState }>(
  'students/addStudent',
  async (student, { getState, rejectWithValue, dispatch }) => {
    try {
      const token = getState().auth.token;
      await axios.post('http://localhost:8080/admin/students/addStudent', student, {
        headers: { Authorization: `Bearer ${token}` },
      });
    
      await dispatch(fetchStudents());
      return student; 
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

export const updateStudent = createAsyncThunk<
  Student,
  { id: number; updatedData: Student },
  { state: RootState }
>('students/updateStudent', async ({ id, updatedData }, { getState, rejectWithValue, dispatch }) => {
  try {
    const token = getState().auth.token;
    await axios.put(`http://localhost:8080/admin/students/updateStudent/${id}`, updatedData, {
      headers: { Authorization: `Bearer ${token}` },
    });

    await dispatch(fetchStudents());
    return updatedData;
  } catch (err: unknown) {
    if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
    if (err instanceof Error) return rejectWithValue(err.message);
    return rejectWithValue(String(err));
  }
});

export const deleteStudent = createAsyncThunk<number, number, { state: RootState }>(
  'students/delete',
  async (id, { getState, rejectWithValue, dispatch }) => {
    try {
      const token = getState().auth.token;
      await axios.delete(`http://localhost:8080/admin/students/deleteStudent/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
   
      await dispatch(fetchStudents());
      return id;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

const studentSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
 
      .addCase(addStudent.rejected, (state, action) => {
        state.error = action.payload as string | null;
      })
      .addCase(updateStudent.rejected, (state, action) => {
        state.error = action.payload as string | null;
      })
      .addCase(deleteStudent.rejected, (state, action) => {
        state.error = action.payload as string | null;
      });
  },
});

export default studentSlice.reducer;
