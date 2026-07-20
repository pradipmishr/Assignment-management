
import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";


export interface Assignment {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  courseCode?: string;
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
interface TeacherAssignmentState {
  assignments: Assignment[];
  submissions: Submission[]; 
  loading: boolean;
  error: string | null;
}

const initialState: TeacherAssignmentState = {
  assignments: [],
  submissions: [],
  loading: false,
  error: null,
};

export const fetchTeacherAssignmentsByCourse = createAsyncThunk<
  Assignment[],
  string, 
  { state: RootState }
>(
  "teacherAssignments/fetchByCourse",
  async (courseCode, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const encodedCourse = encodeURIComponent(courseCode); 

      const res = await axios.get(
        `http://localhost:8080/teacher/courses/${encodedCourse}/assignments`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      return res.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);


export const uploadTeacherAssignment = createAsyncThunk<
  Assignment,
  { title: string; description: string; dueDate: string; courseCode: string; file: File },
  { state: RootState }
>(
  "teacherAssignments/uploadAssignment",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("description", payload.description);
      formData.append("dueDate", payload.dueDate);
      formData.append("courseCode", payload.courseCode);
      formData.append("file", payload.file);

      const res = await axios.post(
        "http://localhost:8080/teacher/assignments",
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
      if (axios.isAxiosError(err)) return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

export const updateTeacherAssignment = createAsyncThunk<
  Assignment,
  {
    courseCode: string;
    assignmentId: number;
    title: string;
    file?: File; 
  },
  { state: RootState }
>(
  "teacherAssignments/updateAssignment",
  async ({ courseCode, assignmentId, title, file }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("title", title);
      if (file) {
        formData.append("file", file);
      }

      const res = await axios.put(
        `http://localhost:8080/teacher/courses/${encodeURIComponent(
          courseCode
        )}/assignments/${assignmentId}`,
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



export const fetchAssignmentSubmissions = createAsyncThunk<
  Submission[], 
  { courseCode: string; assignmentId: number }, 
  { state: RootState }
>(
  "teacherAssignments/fetchSubmissions",
  async ({ courseCode, assignmentId }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.get(
        `http://localhost:8080/teacher/courses/${encodeURIComponent(
          courseCode
        )}/assignments/${assignmentId}/submissions`,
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



export const gradeSubmission = createAsyncThunk<
  Submission, 
  { submissionId: number; grade: number; feedback: string }, 
  { state: RootState }
>(
  "teacherAssignments/gradeSubmission",
  async ({ submissionId, grade, feedback }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.put(
        `http://localhost:8080/teacher/submissions/${submissionId}/grade`,
        { grade, feedback },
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
  }
);



const teacherAssignmentSlice = createSlice({
  name: "teacherAssignments",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearAssignments(state) {
      state.assignments = [];
    },
  },
  extraReducers: (builder) => {
    // GET Assignments
    builder
      .addCase(fetchTeacherAssignmentsByCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeacherAssignmentsByCourse.fulfilled, (state, action: PayloadAction<Assignment[]>) => {
        state.loading = false;
        state.assignments = action.payload;
      })
      .addCase(fetchTeacherAssignmentsByCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });

    
    builder
      .addCase(uploadTeacherAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadTeacherAssignment.fulfilled, (state, action: PayloadAction<Assignment>) => {
        state.loading = false;
        state.assignments.push(action.payload); 
      })
      .addCase(uploadTeacherAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
        .addCase(updateTeacherAssignment.pending, (state) => {
    state.loading = true;
    state.error = null;
  })
  .addCase(updateTeacherAssignment.fulfilled, (state, action: PayloadAction<Assignment>) => {
    state.loading = false;

    const index = state.assignments.findIndex(
      (a) => a.id === action.payload.id
    );

    if (index !== -1) {
      state.assignments[index] = action.payload;
    }
  })
  .addCase(updateTeacherAssignment.rejected, (state, action) => {
    state.loading = false;
    state.error = action.payload as string | null;
  })
    .addCase(fetchAssignmentSubmissions.pending, (state) => {
    state.loading = true;
    state.error = null;
  })
  .addCase(fetchAssignmentSubmissions.fulfilled, (state, action: PayloadAction<Submission[]>) => {
    state.loading = false;
 
    state.submissions = action.payload;
  })
  .addCase(fetchAssignmentSubmissions.rejected, (state, action) => {
    state.loading = false;
    state.error = action.payload as string | null;
  })
   .addCase(gradeSubmission.pending, (state) => {
    state.loading = true;
    state.error = null;
  })
  .addCase(gradeSubmission.fulfilled, (state, action: PayloadAction<Submission>) => {
    state.loading = false;
    const index = state.submissions.findIndex(s => s.id === action.payload.id);
    if (index !== -1) {
      state.submissions[index] = action.payload;
    }
  })
  .addCase(gradeSubmission.rejected, (state, action) => {
    state.loading = false;
    state.error = action.payload as string | null;
  });
  },
});

export const { clearError, clearAssignments } = teacherAssignmentSlice.actions;

export default teacherAssignmentSlice.reducer;
