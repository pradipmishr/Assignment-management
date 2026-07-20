import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import type { AppDispatch, RootState } from "../../store/store";
import { deleteStudyMaterial, fetchStudyMaterialsByCourse, updateStudyMaterial, uploadStudyMaterial, type StudyMaterial } from "../../store/faculty/studymaterial";
import { BIM_COURSES } from "../../admin/const";


const TeacherStudyMaterialsTable = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const course = courseId || "";

  const dispatch = useDispatch<AppDispatch>();
  const { materials, loading } = useSelector(
    (state: RootState) => state.teacherStudyMaterials
  );

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [editingMaterial, setEditingMaterial] =
    useState<StudyMaterial | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);

  useEffect(() => {
    if (course) {
      dispatch(fetchStudyMaterialsByCourse(course));
    }
  }, [course, dispatch]);

  const handleAddMaterial = async () => {
    if (!course || !title || !description || !file) {
      toast.error("Please fill all fields and upload a file.");
      return;
    }

    try {
      await dispatch(
        uploadStudyMaterial({
          courseCode: course,
          title,
          description,
          file,
        })
      ).unwrap();

      toast.success("Study material added");

      setAddOpen(false);
      setTitle("");
      setDescription("");
      setFile(null);
    } catch {
      toast.error("Failed to add study material FILE SHOULD BE LESS THE! mb");
    }
  };

  const handleEditClick = (material: StudyMaterial) => {
    setEditingMaterial(material);
    setEditTitle(material.title);
    setEditDescription(material.description);
    setEditFile(null);
    setEditOpen(true);
  };

  const handleUpdateMaterial = async () => {
    if (!editingMaterial || !course) return;

    try {
      await dispatch(
        updateStudyMaterial({
          courseCode: course,
          materialId: editingMaterial.id,
          title: editTitle,
          description: editDescription,
          file: editFile ?? undefined,
        })
      ).unwrap();

      toast.success("Study material updated");
      setEditOpen(false);
      setEditingMaterial(null);
    } catch {
      toast.error("Failed to update study material");
    }
  };

  const handleDeleteMaterial = async (materialId: number) => {
    if (!course) return;

    try {
      await dispatch(
        deleteStudyMaterial({ courseCode: course, materialId })
      ).unwrap();

      toast.success("Study material deleted");
    } catch {
      toast.error("Failed to delete study material");
    }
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
          Study Materials – {courseLabel} ({course})
        </Typography>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setAddOpen(true)}
        >
          Add Material
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>File</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {materials.length > 0 ? (
              materials.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>{m.title}</TableCell>
                  <TableCell>{m.description}</TableCell>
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
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(m.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleEditClick(m)}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteMaterial(m.id)}
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  {loading ? "Loading..." : "No study materials found"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Study Material</DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={3}
          />
          <Button variant="outlined" component="label">
            Upload File
            <input type="file" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </Button>
          {file && <Typography variant="body2">{file.name}</Typography>}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddMaterial} disabled={loading}>
            {loading ? <CircularProgress size={22} /> : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Study Material</DialogTitle>

        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField value={editTitle} onChange={(e) => setEditTitle(e.target.value)} label="Title" />
          <TextField
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            label="Description"
            multiline
            rows={3}
          />
          <Button variant="outlined" component="label">
            Change File
            <input type="file" hidden onChange={(e) => setEditFile(e.target.files?.[0] ?? null)} />
          </Button>
          {editFile && <Typography variant="body2">{editFile.name}</Typography>}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateMaterial} disabled={loading}>
            {loading ? <CircularProgress size={22} /> : "Update"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TeacherStudyMaterialsTable;
