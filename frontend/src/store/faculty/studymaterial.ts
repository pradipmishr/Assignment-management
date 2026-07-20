import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "../store";

export interface StudyMaterial {
  id: number;
  title: string;
  description: string;
  teacherName: string;
  fileUrl?: string | null;
  createdAt: string;
}

interface TeacherStudyMaterialState {
  materials: StudyMaterial[];
  loading: boolean;
  error: string | null;
}

const initialState: TeacherStudyMaterialState = {
  materials: [],
  loading: false,
  error: null,
};

export const fetchStudyMaterialsByCourse = createAsyncThunk<
  StudyMaterial[],
  string,
  { state: RootState }
>(
  "teacherStudyMaterials/fetchByCourse",
  async (courseCode, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const res = await axios.get(
        `http://localhost:8080/teacher/courses/${encodeURIComponent(
          courseCode
        )}/study-materials`,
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

export const uploadStudyMaterial = createAsyncThunk<
  StudyMaterial,
  {
    title: string;
    description: string;
    courseCode: string;
    file: File;
  },
  { state: RootState }
>(
  "teacherStudyMaterials/upload",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("description", payload.description);
      formData.append("file", payload.file);

      const res = await axios.post(
        `http://localhost:8080/teacher/courses/${encodeURIComponent(
          payload.courseCode
        )}/study-materials`,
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

export const updateStudyMaterial = createAsyncThunk<
  StudyMaterial,
  {
    courseCode: string;
    materialId: number;
    title: string;
    description: string;
    file?: File;
  },
  { state: RootState }
>(
  "teacherStudyMaterials/update",
  async (
    { courseCode, materialId, title, description, file },
    { getState, rejectWithValue }
  ) => {
    try {
      const token = getState().auth.token;

      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      if (file) {
        formData.append("file", file);
      }

      const res = await axios.put(
        `http://localhost:8080/teacher/courses/${encodeURIComponent(
          courseCode
        )}/study-materials/${materialId}`,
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

export const deleteStudyMaterial = createAsyncThunk<
  number,
  { courseCode: string; materialId: number },
  { state: RootState }
>(
  "teacherStudyMaterials/delete",
  async ({ courseCode, materialId }, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;

      await axios.delete(
        `http://localhost:8080/teacher/courses/${encodeURIComponent(
          courseCode
        )}/study-materials/${materialId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return materialId;
    } catch (err: unknown) {
      if (axios.isAxiosError(err))
        return rejectWithValue(err.response?.data?.message || err.message);
      if (err instanceof Error) return rejectWithValue(err.message);
      return rejectWithValue(String(err));
    }
  }
);

const teacherStudyMaterialSlice = createSlice({
  name: "teacherStudyMaterials",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearMaterials(state) {
      state.materials = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudyMaterialsByCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchStudyMaterialsByCourse.fulfilled,
        (state, action: PayloadAction<StudyMaterial[]>) => {
          state.loading = false;
          state.materials = action.payload;
        }
      )
      .addCase(fetchStudyMaterialsByCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(uploadStudyMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        uploadStudyMaterial.fulfilled,
        (state, action: PayloadAction<StudyMaterial>) => {
          state.loading = false;
          state.materials.push(action.payload);
        }
      )
      .addCase(uploadStudyMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(updateStudyMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        updateStudyMaterial.fulfilled,
        (state, action: PayloadAction<StudyMaterial>) => {
          state.loading = false;
          const index = state.materials.findIndex(
            (m) => m.id === action.payload.id
          );
          if (index !== -1) {
            state.materials[index] = action.payload;
          }
        }
      )
      .addCase(updateStudyMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      })
      .addCase(deleteStudyMaterial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        deleteStudyMaterial.fulfilled,
        (state, action: PayloadAction<number>) => {
          state.loading = false;
          state.materials = state.materials.filter(
            (m) => m.id !== action.payload
          );
        }
      )
      .addCase(deleteStudyMaterial.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string | null;
      });
  },
});

export const { clearError, clearMaterials } =
  teacherStudyMaterialSlice.actions;

export default teacherStudyMaterialSlice.reducer;
