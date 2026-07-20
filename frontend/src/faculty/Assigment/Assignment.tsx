
import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import { useParams } from "react-router-dom";

import {
  fetchTeacherAssignmentsByCourse,
  updateTeacherAssignment,
  uploadTeacherAssignment,
  fetchAssignmentSubmissions,
  gradeSubmission,
  type Assignment,
  type Submission,
} from "../../store/faculty/Assigment";

import { Add, AddComment, Edit } from "@mui/icons-material";
import { toast } from "react-toastify";
import { BIM_COURSES } from "../../admin/const";

const TeacherAssignmentsTable = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [addOpen, setAddOpen] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);

  const [submissionsOpen, setSubmissionsOpen] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [gradeValue, setGradeValue] = useState<number>(0);
  const [feedback, setFeedback] = useState("");

  const dispatch = useDispatch<AppDispatch>();
  const { assignments, loading } = useSelector(
    (state: RootState) => state.teacherAssignments
  );

  const course = courseId || "";


  useEffect(() => {
    if (course) {
      dispatch(fetchTeacherAssignmentsByCourse(course));
    }
  }, [course, dispatch]);


  const handleAddAssignment = async () => {
   if (!course || !title || !description || !dueDate || !file) {
      toast.error("Please fill in all fields and upload a file.");
      return;
    }

    try {
      await dispatch(
        uploadTeacherAssignment({
          courseCode: course,
          title,
          description,
          dueDate,
          file,
        })
      ).unwrap();

      toast.success("Assignment added successfully");

      setAddOpen(false);
      setTitle("");
      setDescription("");
      setDueDate("");
      setFile(null);

      dispatch(fetchTeacherAssignmentsByCourse(course));
    } catch (err) {
      console.error("Failed to add assignment:", err);
       toast.error("Failed to add assignment.");
    }
  };

 
  const handleEditClick = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setEditTitle(assignment.title);
    setEditFile(null);
    setEditOpen(true);
  };

  const handleUpdateAssignment = async () => {
    if (!editingAssignment || !course) return;

    try {
      await dispatch(
        updateTeacherAssignment({
          courseCode: course,
          assignmentId: editingAssignment.id,
          title: editTitle,
          file: editFile ?? undefined,
        })
      ).unwrap();
      toast.success("Assignment updated successfully");

      setEditOpen(false);
      setEditingAssignment(null);
    } catch (err) {
      console.error("Update failed:", err);
       toast.error( "Failed to update assignment.");
    }
  };


  const handleViewSubmissions = async (assignment: Assignment) => {
    if (!course) return;

    setCurrentAssignment(assignment);
    setSubmissionsOpen(true);

    try {
      const result = await dispatch(
        fetchAssignmentSubmissions({
          courseCode: course,
          assignmentId: assignment.id,
        })
      ).unwrap();

      setSubmissions(result);
    } catch (err) {
      console.error("Failed to fetch submissions:", err);
       toast.error(  "Failed to fetch submissions.");
    }
  };


  const handleOpenGradeDialog = (submission: Submission) => {
    setCurrentSubmission(submission);
    setGradeValue(submission.grade ? Number(submission.grade) : 0);
    setFeedback("");
    setGradeDialogOpen(true);
  };

  const handleSubmitGrade = async () => {
    if (!currentSubmission?.submissionId) return;

    await dispatch(
      gradeSubmission({
        submissionId: currentSubmission.submissionId,
        grade: gradeValue,
        feedback,
      })
    ).unwrap();

    setSubmissions((prev) =>
      prev.map((s) =>
        s.submissionId === currentSubmission.submissionId
          ? { ...s, grade: String(gradeValue) }
          : s
      )
    );

    setGradeDialogOpen(false);
    setCurrentSubmission(null);
  };
  const getCourseLabel = (courseCode: string): string => {
  for (const semester of Object.values(BIM_COURSES)) {
    const course = semester.find((c) => c.value === courseCode);
    if (course) return course.label;
  }
  return courseCode; 
};
const courseLabel = getCourseLabel(course);
  return (
    <Box p={3}>

      <Box display="flex" justifyContent="space-between" mb={3}>
        <Typography variant="h5" fontWeight={600}>
          Assignments – {courseLabel} ({course})
        </Typography>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setAddOpen(true)}
        >
          Add Assignment
        </Button>
      </Box>


      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>File</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assignments.length > 0 ? (
              assignments.map((a: Assignment) => (
                <TableRow key={a.id}>
                  <TableCell>{a.title}</TableCell>
                  <TableCell>{a.description}</TableCell>
                  <TableCell>
                    {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell>
                    {a.fileUrl ? (
                      <Button
                        variant="outlined"
                        size="small"
                        href={a.fileUrl}
                        target="_blank"
                      >
                        Download
                      </Button>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEditClick(a)} color="primary">
                      <Edit />
                    </IconButton>
                    <IconButton onClick={() => handleViewSubmissions(a)} color="primary">
                      <Add />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  {loading ? "Loading..." : "No assignments found"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>


      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Assignment</DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
          />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />
          <TextField
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: new Date().toISOString().split("T")[0] }}
          />
          <Button variant="outlined" component="label">
            Upload File
            <input
              type="file"
              hidden
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
            />
          </Button>
          {file && <Typography variant="body2">{file.name}</Typography>}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddAssignment} disabled={loading}>
            {loading ? <CircularProgress size={22} /> : "Add"}
          </Button>
        </DialogActions>
      </Dialog>


      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Assignment</DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            fullWidth
          />
          <Button variant="outlined" component="label">
            Change File
            <input
              type="file"
              hidden
              onChange={(e) => setEditFile(e.target.files ? e.target.files[0] : null)}
            />
          </Button>
          {editFile && <Typography variant="body2">New file: {editFile.name}</Typography>}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateAssignment} disabled={!editTitle || loading}>
            {loading ? <CircularProgress size={22} /> : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={submissionsOpen} onClose={() => setSubmissionsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Submissions for: {currentAssignment?.title}</DialogTitle>

        <DialogContent>
          {submissions.length > 0 ? (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Student Name</TableCell>
                    <TableCell>Submitted At</TableCell>
                    <TableCell>File</TableCell>
                    <TableCell>Grade</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((s) => (
                    <TableRow key={s.submissionId}>
                      <TableCell>{s.studentName}</TableCell>
                      <TableCell>{new Date(s.submittedAt).toLocaleString()}</TableCell>
                      <TableCell>
                        {s.submissionFile ? (
                          <Button variant="outlined" size="small" href={s.submissionFile} target="_blank">
                            Download
                          </Button>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{s.grade ?? "-"}</TableCell>
                      <TableCell>
                        <Button variant="outlined" size="small" onClick={() => handleOpenGradeDialog(s)}>
                          <AddComment />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography>No submissions found.</Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSubmissionsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>


      <Dialog open={gradeDialogOpen} onClose={() => setGradeDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Grade Submission</DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Grade"
            type="number"
            value={gradeValue}
            onChange={(e) => setGradeValue(Number(e.target.value))}
            fullWidth
          />
          <TextField
            label="Feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setGradeDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitGrade} disabled={gradeValue < 0 || gradeValue > 100}>
            Submit Grade
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TeacherAssignmentsTable;

