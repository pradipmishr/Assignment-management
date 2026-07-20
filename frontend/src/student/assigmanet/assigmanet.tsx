import { useState, useEffect } from "react";
import {
  Box,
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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Add, RemoveRedEye } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import {
  fetchAssignmentsByCourse,
  fetchAssignmentSubmissions,
  submitAssignment,
  type Assignment,
} from "../../store/student/assigment";
import { z } from "zod";
import { useParams } from "react-router-dom";
import { BIM_COURSES } from "../../admin/const";
import { toast } from "react-toastify";

const submitAssignmentSchema = z.object({
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.size > 0, "File cannot be empty")
    .refine(
      (file) => file.size <= 10 * 1024 * 1024,
      "File size must be less than 10MB",
    ),
});

const StudentAssignments = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { courseId } = useParams<{ courseId: string }>();

  const { assignments, loading, error } = useSelector(
    (state: RootState) => state.assignments,
  );

  const [submitOpen, setSubmitOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const [selectedAssignmentId, setSelectedAssignmentId] = useState<
    number | null
  >(null);
  const [activeAssignmentId, setActiveAssignmentId] = useState<number | null>(
    null,
  );

  const [file, setFile] = useState<File | null>(null);

  const [submissionMap, setSubmissionMap] = useState<
    Record<number, { grade?: string; feedback?: string }>
  >({});

  useEffect(() => {
    if (!courseId) return;
    dispatch(fetchAssignmentsByCourse(courseId));
  }, [courseId, dispatch]);

  useEffect(() => {
    if (!courseId || assignments.length === 0) return;

    assignments.forEach(async (assignment) => {
      try {
        const result = await dispatch(
          fetchAssignmentSubmissions({
            courseCode: courseId,
            assignmentId: assignment.id,
          }),
        ).unwrap();

        if (result) {
          setSubmissionMap((prev) => ({
            ...prev,
            [assignment.id]: {
              grade: result.grade,
              feedback: result.feedback,
            },
          }));
        }
      } catch {
        toast.error("you have not submitted this assignment");
      }
    });
  }, [assignments, courseId, dispatch]);

  const handleOpenSubmit = (assignmentId: number) => {
    setSelectedAssignmentId(assignmentId);
    setFile(null);
    setSubmitOpen(true);
  };

  const handleOpenFeedback = (assignmentId: number) => {
    setActiveAssignmentId(assignmentId);
    setFeedbackOpen(true);
  };

  const handleSubmitAssignment = async () => {
    try {
      const parsed = submitAssignmentSchema.parse({ file });

      if (!selectedAssignmentId || !courseId) return;

      await dispatch(
        submitAssignment({
          assignmentId: selectedAssignmentId,
          file: parsed.file,
        }),
      ).unwrap();

      toast.success("Assignment submitted successfully");

      setSubmitOpen(false);
      setSelectedAssignmentId(null);
      setFile(null);

      dispatch(fetchAssignmentsByCourse(courseId));
    } catch (err: any) {
      if (err?.issues?.[0]?.message) {
        toast.error(err.issues[0].message);
      } else {
        toast.error("Assignment submission failed");
      }
    }
  };

  const getCourseLabel = (courseCode?: string): string => {
    if (!courseCode) return "";
    for (const semester of Object.values(BIM_COURSES)) {
      const course = semester.find((c) => c.value === courseCode);
      if (course) return course.label;
    }
    return courseCode;
  };

  const courseLabel = getCourseLabel(courseId);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={600} mb={3}>
        Assignments – {courseLabel} ({courseId})
      </Typography>

      {loading && <CircularProgress />}

      {!loading && courseId && (
        <TableContainer component={Paper} elevation={3}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <strong>Title</strong>
                </TableCell>
                <TableCell>
                  <strong>Description</strong>
                </TableCell>
                <TableCell>
                  <strong>Due Date</strong>
                </TableCell>
                <TableCell>
                  <strong>File</strong>
                </TableCell>
                <TableCell>
                  <strong>Actions</strong>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {assignments.map((a: Assignment) => (
                <TableRow key={a.id}>
                  <TableCell>{a.title}</TableCell>
                  <TableCell>{a.description || "—"}</TableCell>
                  <TableCell>
                    {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell>
                    {a.fileUrl ? (
                      <Button
                        size="small"
                        variant="outlined"
                        href={a.fileUrl}
                        target="_blank"
                      >
                        Download
                      </Button>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenSubmit(a.id)}
                      disabled={!!submissionMap[a.id]}
                    >
                      {submissionMap[a.id] ? "Submitted" : <Add />}
                    </Button>

                    <Button
                      size="small"
                      variant="outlined"
                      sx={{ ml: 1 }}
                      disabled={!submissionMap[a.id]}
                      onClick={() => handleOpenFeedback(a.id)}
                    >
                      <RemoveRedEye />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)}>
        <DialogTitle>Assignment Feedback</DialogTitle>
        <DialogContent>
          {activeAssignmentId && submissionMap[activeAssignmentId] ? (
            <>
              <Typography mb={1}>
                <strong>Grade:</strong>{" "}
                {submissionMap[activeAssignmentId].grade ?? "Not graded"}
              </Typography>
              <Typography>
                <strong>Feedback:</strong>{" "}
                {submissionMap[activeAssignmentId].feedback ?? "No feedback"}
              </Typography>
            </>
          ) : (
            <Alert severity="info">No feedback available</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={submitOpen} onClose={() => setSubmitOpen(false)}>
        <DialogTitle>Submit Assignment</DialogTitle>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <Button variant="outlined" component="label">
            Select File
            <input
              type="file"
              hidden
              onChange={(e) =>
                setFile(e.target.files ? e.target.files[0] : null)
              }
            />
          </Button>

          {file && (
            <Typography variant="body2">Selected: {file.name}</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubmitOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmitAssignment}
            disabled={loading}
          >
            {loading ? <CircularProgress size={22} /> : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StudentAssignments;
