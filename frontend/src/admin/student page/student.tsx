
import { useEffect, useMemo, useState } from 'react';
import {
  Box, Button, IconButton, InputAdornment, Pagination, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions
} from '@mui/material';
import { Search, Edit, Delete } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import {
  addStudent,
  fetchStudents,
  updateStudent,
  deleteStudent,
  type Student
} from '../../store/Admin/student';
import StudentFormDialog from './AddEdit';
import { toast } from 'react-toastify';

const rowsPerPage = 5;

export default function StudentTable() {
  const dispatch = useDispatch<AppDispatch>();
  const { students, loading, error } = useSelector(
    (state: RootState) => state.students
  );

  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

  const filteredData = useMemo(() => {
    const query = searchText.toLowerCase();

    return students.filter((s) => {
      const name = s.name ?? '';
      const email = s.email ?? '';
      const username = s.username ?? '';
      const rollNo = s.rollNo ?? '';

      return (
        name.toLowerCase().includes(query) ||
        email.toLowerCase().includes(query) ||
        username.toLowerCase().includes(query) ||
        rollNo.toLowerCase().includes(query)
      );
    });
  }, [students, searchText]);

  useEffect(() => {
    setPage(1);
  }, [searchText]);

  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const handleAddClick = () => {
    setEditStudent(null);
    setOpenForm(true);
  };

  const handleEditClick = (student: Student) => {
    setEditStudent(student);
    setOpenForm(true);
  };

  const handleSubmit = (data: Student) => {
    if (data.id) {
      dispatch(updateStudent({ id: data.id, updatedData: data }));
      toast.success("student update sucessfully")
    } else {
      dispatch(addStudent(data));
      toast.success("student added successfully")
    }
    setOpenForm(false);
  };

  const handleDeleteClick = (student: Student) => {
    setStudentToDelete(student);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (studentToDelete?.id) {
      dispatch(deleteStudent(studentToDelete.id));
      toast.success("Student delete sucessfully")
    }
    setDeleteDialogOpen(false);
    setStudentToDelete(null);
  };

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
          <Typography variant="h6">Students</Typography>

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
                )
              }}
            />
            <Button variant="contained" onClick={handleAddClick}>
              Add
            </Button>
          </Box>
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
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
                    <TableCell><strong>Name</strong></TableCell>
                    <TableCell><strong>Email</strong></TableCell>
                    <TableCell><strong>Username</strong></TableCell>
                    <TableCell><strong>Roll No</strong></TableCell>
                    <TableCell><strong>Batch</strong></TableCell>
                    <TableCell><strong>Semester</strong></TableCell>
                    <TableCell><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No students found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedData.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{s.name || '-'}</TableCell>
                        <TableCell>{s.email || '-'}</TableCell>
                        <TableCell>{s.username || '-'}</TableCell>
                        <TableCell>{s.rollNo || '-'}</TableCell>
                        <TableCell>{s.batch || '-'}</TableCell>
                        <TableCell>{s.semester || '-'}</TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            color='primary'
                            onClick={() => handleEditClick(s)}
                          >
                            <Edit />
                          </IconButton>
                          <IconButton
                            size="small"
                            color='error'
                            onClick={() => handleDeleteClick(s)}
                          >
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mt={2}
              flexWrap="wrap"
              gap={1}
            >
              <Typography variant="body2">
                Page {page} of {Math.max(1, Math.ceil(filteredData.length / rowsPerPage))}
              </Typography>

              <Pagination
                count={Math.max(1, Math.ceil(filteredData.length / rowsPerPage))}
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

      {/* ADD / EDIT DIALOG */}
      <StudentFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editStudent}
      />

      {/* DELETE CONFIRMATION */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete{' '}
          <strong>{studentToDelete?.name || 'this student'}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={confirmDelete}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
