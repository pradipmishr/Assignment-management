import { useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Pagination,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Chip,
} from "@mui/material";
import { Search, Visibility, Edit, Delete } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import {
  addTeacher,
  fetchTeacher,
  updateTeacher,
  deleteTeacher,
  type Teacher,
} from "../../store/Admin/teacher";
import TeacherFormDialog from "./AddEdit";
import { BIM_COURSES } from "../const";
import { toast } from "react-toastify";

const rowsPerPage = 5;

export default function StudentTable() {
  const dispatch = useDispatch<AppDispatch>();
  const { teachers, loading, error } = useSelector(
    (state: RootState) => state.teachers
  );

  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [editStudent, setEditStudent] = useState<Teacher | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Teacher | null>(null);

  useEffect(() => {
    dispatch(fetchTeacher());
  }, [dispatch]);

  const handleAddClick = () => {
    setEditStudent(null);
    setOpenForm(true);
  };

  const handleEditClick = (student: Teacher) => {
    setEditStudent(student);
    setOpenForm(true);
  };

  const handleSubmit = (data: Teacher) => {
    if (data.id) {
      dispatch(updateTeacher({ id: data.id, updatedData: data }));
      toast.success("teacher update successfully")
    } else {
      dispatch(addTeacher(data));
      toast.success("Teacher update sucessfully")
    }
    setOpenForm(false);
  };

  const handleDeleteClick = (student: Teacher) => {
    setStudentToDelete(student);
    setDeleteDialogOpen(true);
   
  };

  const confirmDelete = () => {
    if (studentToDelete?.id) {
      dispatch(deleteTeacher(studentToDelete.id));
       toast.success("Delete the student the successfully")
    }
    setDeleteDialogOpen(false);
    setStudentToDelete(null);
  };

  const filteredData = teachers.filter((s) =>
    s.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const COURSE_CODE_MAP: Record<string, string> = Object.values(BIM_COURSES)
    .flat()
    .reduce((acc, course) => {
      acc[course.value] = course.label;
      return acc;
    }, {} as Record<string, string>);

  return (
    <Box p={2}>
      <Paper elevation={2} sx={{ borderRadius: 2, p: 2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
          flexWrap="wrap"
          gap={2}
        >
          <Typography variant="h6">Teacher</Typography>
          <Box display="flex" gap={1} alignItems="center">
            <TextField
              size="small"
              placeholder="Search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
            <Button variant="contained" onClick={handleAddClick}>
              Add
            </Button>
          </Box>
        </Box>

        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            py={4}
          >
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Name</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Email</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Username</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Role</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Total Subject</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Course</strong>
                    </TableCell>

                    <TableCell>
                      <strong>Actions</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredData
                    .slice((page - 1) * rowsPerPage, page * rowsPerPage)
                    .map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{s.name}</TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell>{s.username}</TableCell>
                        <TableCell>{s.teacherRole}</TableCell>
                        <TableCell>{s.totalSubjects}</TableCell>
                        <TableCell>
                          {s.courseCodes && s.courseCodes.length > 0
                            ? s.courseCodes
                                .map((code) => COURSE_CODE_MAP[code] ?? code)
                                .join(", ")
                            : "—"}
                        </TableCell>

                        <TableCell>
                          <IconButton>
                            <Visibility />
                          </IconButton>
                          <IconButton
                            onClick={() => handleEditClick(s)}
                            color="primary"
                          >
                            <Edit />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDeleteClick(s)}
                            color="error"
                          >
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mt={2}
            >
              <Typography variant="body2">
                Page {page} of {Math.ceil(filteredData.length / rowsPerPage)}
              </Typography>
              <Pagination
                count={Math.ceil(filteredData.length / rowsPerPage)}
                page={page}
                onChange={(_, val) => setPage(val)}
                color="primary"
                size="small"
              />
              <Typography variant="body2">
                Total Students: {filteredData.length}
              </Typography>
            </Box>
          </>
        )}
      </Paper>

      <TeacherFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editStudent}
      />

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete{" "}
          <strong>{studentToDelete?.name}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
