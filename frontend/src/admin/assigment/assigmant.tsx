
import  { useState, useEffect } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Typography,
  Link,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import { fetchSubmissionsBySemester } from "../../store/Admin/assigement";
import { semester as SEMESTERS } from "../const";

const SubmissionsBySemester = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { submissions, loading, error } = useSelector(
    (state: RootState) => state.submissions
  );

  const [semester, setSemester] = useState<string>("");

  const flatSubmissions = submissions?.courses.flatMap((course) =>
    course.assignments.flatMap((assignment) =>
      assignment.submissions.map((sub) => ({
        id: sub.submissionId,
        studentName: sub.studentName,
        courseCode: course.courseCode,
        assignmentTitle: assignment.title,
        grade: sub.grade,
        feedback: sub.feedback,
        submittedAt: sub.submissionDate,
        fileUrl: sub.fileUrl,
      }))
    )
  ) || [];

  useEffect(() => {
    if (semester) {
      dispatch(fetchSubmissionsBySemester({ semester: Number(semester) }));
    }
  }, [semester, dispatch]);

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={600} mb={3}>
        Submissions by Semester
      </Typography>

   
      <Grid container spacing={2} mb={3}>
        
          <FormControl fullWidth>
            <InputLabel>Semester</InputLabel>
            <Select
              value={semester}
              label="Semester"
              fullWidth
              onChange={(e) => setSemester(e.target.value)}
            >
              {(Object.keys(SEMESTERS) as Array<keyof typeof SEMESTERS>).map((key) => (
                <MenuItem key={key} value={SEMESTERS[key].value}>
                  {SEMESTERS[key].label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
    
      </Grid>

      {/* Loading / Error */}
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      {/* Submissions Table */}
      {!loading && flatSubmissions.length > 0 && (
        <TableContainer component={Paper} elevation={3}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>#</strong></TableCell>
                <TableCell><strong>Student Name</strong></TableCell>
                <TableCell><strong>Course Code</strong></TableCell>
                <TableCell><strong>Assignment Title</strong></TableCell>
                <TableCell><strong>Grade</strong></TableCell>
                <TableCell><strong>Feedback</strong></TableCell>
                <TableCell><strong>Submitted At</strong></TableCell>
                <TableCell><strong>File</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {flatSubmissions.map((sub, index) => (
                <TableRow key={sub.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{sub.studentName}</TableCell>
                  <TableCell>{sub.courseCode}</TableCell>
                  <TableCell>{sub.assignmentTitle}</TableCell>
                  <TableCell>{sub.grade ?? "Not graded"}</TableCell>
                  <TableCell>{sub.feedback ?? "No feedback"}</TableCell>
                  <TableCell>
                    {new Date(sub.submittedAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Link href={sub.fileUrl} target="_blank" underline="hover">
                      View File
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {!loading && flatSubmissions.length === 0 && semester && (
        <Alert severity="info">No submissions found for this semester.</Alert>
      )}
    </Box>
  );
};

export default SubmissionsBySemester;
