import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  CircularProgress,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from "@mui/material";
import type { AppDispatch, RootState } from "../../store/store";
import { fetchStudentStudyMaterials, type StudyMaterial } from "../../store/student/studymaterial";


const StudentStudyMaterialsPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const course = courseId || "";

  const dispatch = useDispatch<AppDispatch>();

  const { materials, loading, error } = useSelector(
    (state: RootState) => state.studentStudyMaterials
  );

  useEffect(() => {
    if (course) {
      dispatch(fetchStudentStudyMaterials(course));
    }
  }, [course, dispatch]);

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={600} mb={3}>
        Study Materials – {course}
      </Typography>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      {!loading && materials.length === 0 && <Alert severity="info">No study materials found.</Alert>}

      {!loading && materials.length > 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>File</TableCell>
                <TableCell>Created At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {materials.map((m: StudyMaterial) => (
                <TableRow key={m.id}>
                  <TableCell>{m.title}</TableCell>
                  <TableCell>{m.description || "—"}</TableCell>
                  <TableCell>
                    {m.fileUrl ? (
                      <Button
                        variant="outlined"
                        size="small"
                        href={m.fileUrl}
                        target="_blank"
                      >
                        Download
                      </Button>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>{new Date(m.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default StudentStudyMaterialsPage;
