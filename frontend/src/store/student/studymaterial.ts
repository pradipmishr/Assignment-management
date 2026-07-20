import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

export interface StudyMaterial {
  id: number;
  title: string;
  description: string;
  fileUrl?: string;
  createdAt: string;
}

interface StudentStudyMaterialsState {
  materials: StudyMaterial[];
  loading: boolean;
  error: string | null;
}

const initialState: StudentStudyMaterialsState = {
  materials: [],
  loading: false,
  error: null,
};

// Async thunk to fetch study materials by course
export const fetchStudentStudyMaterials = createAsyncThunk<
  StudyMaterial[],
  string,
  { rejectValue: string }
>("studentStudyMaterials/fetchByCourse", async (courseCode, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token"); // or wherever you store JWT
    const response = await axios.get<StudyMaterial[]>(
      `http://localhost:8080/student/courses/${courseCode}/study-materials`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (err: any) {
    if (err.response?.data?.message) return rejectWithValue(err.response.data.message);
    return rejectWithValue("Failed to fetch study materials");
  }
});

const studentStudyMaterialsSlice = createSlice({
  name: "studentStudyMaterials",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentStudyMaterials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudentStudyMaterials.fulfilled, (state, action: PayloadAction<StudyMaterial[]>) => {
        state.loading = false;
        state.materials = action.payload;
      })
      .addCase(fetchStudentStudyMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export default studentStudyMaterialsSlice.reducer;
