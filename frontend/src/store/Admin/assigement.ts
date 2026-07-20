import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";

export interface Submission {
  submissionId: number;
  studentName: string;
  rollNo: string;
  submissionDate: string;
  fileUrl: string;
  grade?: number | null;
  feedback?: string | null;
}

export interface AssignmentWithSubmissions {
  assignmentId: number;
  title: string;
  dueDate: string;
  teacherName: string;
  totalSubmissions: number;
  gradedCount: number;
  pendingCount: number;
  submissions: Submission[];
}

export interface CourseWithAssignments {
  courseCode: string;
  courseName: string;
  assignments: AssignmentWithSubmissions[];
}

export interface SemesterSubmissions {
  semester: number;
  courses: CourseWithAssignments[];
}

interface SubmissionState {
  submissions: SemesterSubmissions | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubmissionState = {
  submissions: null,
  loading: false,
  error: null,
};


export const fetchSubmissionsBySemester = createAsyncThunk<
  SemesterSubmissions,
  { semester: number },
  { state: RootState }
>(
  "admin/fetchSubmissionsBySemester",
  async ({ semester }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.get(
        `http://localhost:8080/admin/submissions/semester/${semester}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return res.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(err.response?.data?.message || err.message);
      }
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);


const submissionSlice = createSlice({
  name: "submissions",
  initialState,
  reducers: {
    clearSubmissionError(state) {
      state.error = null;
    },
    clearSubmissions(state) {
      state.submissions = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubmissionsBySemester.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchSubmissionsBySemester.fulfilled,
        (state, action: PayloadAction<SemesterSubmissions>) => {
          state.loading = false;
          state.submissions = action.payload;
        }
      )
      .addCase(fetchSubmissionsBySemester.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSubmissionError, clearSubmissions } = submissionSlice.actions;
export default submissionSlice.reducer;
