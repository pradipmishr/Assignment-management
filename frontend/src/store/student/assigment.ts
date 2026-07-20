import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";

export interface Assignment {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  fileUrl?: string;
}
export interface Submission {
  feedback: string;
  id: number;
  submissionId: number;
  studentName: string;
  submittedAt: string;
  submissionFile?: string;
  grade?: string;
}

interface AssignmentState {
  assignments: Assignment[];
  submissions: Submission[];
  loading: boolean;
  error: string | null;
}

const initialState: AssignmentState = {
  assignments: [],
  submissions: [],
  loading: false,
  error: null,
};


export const fetchAssignmentsByCourse = createAsyncThunk<
  Assignment[],
  string, 
  { state: RootState }
>(
  "assignments/fetchByCourse",
  async (courseCode, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;


      const encodedCourse = encodeURIComponent(courseCode);

      const res = await axios.get(
        `http://localhost:8080/student/courses/${encodedCourse}/assignments`,
        {
          headers: { Authorization: `Bearer ${token}` },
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

export const submitAssignment = createAsyncThunk<
  void,
  { assignmentId: number; file: File },
  { state: RootState }
>(
  "assignments/submit",
  async ({ assignmentId, file }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("file", file);

      await axios.post(
        `http://localhost:8080/student/assignments/${assignmentId}/submit`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

export const fetchAssignmentSubmissions = createAsyncThunk<
  Submission | null, // return type
  { courseCode: string; assignmentId: number }, // argument type
  { state: RootState }
>(
  "teacherAssignments/fetchSubmissions",
  async ({ courseCode, assignmentId }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.get(
        `http://localhost:8080/student/courses/${encodeURIComponent(
          courseCode
        )}/assignments/${assignmentId}/submission`,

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
  }
);

const assignmentSlice = createSlice({
  name: "studentAssignments",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignmentsByCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAssignmentsByCourse.fulfilled,
        (state, action: PayloadAction<Assignment[]>) => {
          state.loading = false;
          state.assignments = action.payload;
        }
      )
      .addCase(fetchAssignmentsByCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(submitAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitAssignment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(submitAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAssignmentSubmissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchAssignmentSubmissions.fulfilled,
        (state, action: PayloadAction<Submission[]>) => {
          state.loading = false;
          // You can store submissions separately or inside assignments
          // For example, let's store in a new field:
          state.submissions = action.payload;
        }
      )
      .addCase(fetchAssignmentSubmissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });
  },
});

export default assignmentSlice.reducer;
