import  { useEffect, useState } from 'react';
import {
  Box, Button, IconButton, InputAdornment, Pagination, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions
} from '@mui/material';
import { Search, Visibility, Edit, Delete } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { addStudent, fetchStudents, updateStudent, deleteStudent, type Student } from '../../store/faculty/student';
import StudentFormDialog from './AddEdit';

const rowsPerPage = 5;

export default function StudentTable() {
  const dispatch = useDispatch<AppDispatch>();
  const { students, loading, error } = useSelector((state: RootState) => state.teacherstudents);

  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [openForm, setOpenForm] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);


  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  useEffect(() => {
    dispatch(fetchStudents());
  }, [dispatch]);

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
    } else {
      dispatch(addStudent(data));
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
    }
    setDeleteDialogOpen(false);
    setStudentToDelete(null);
  };

  const filteredData = students.filter((s) => s.name.toLowerCase().includes(searchText.toLowerCase()));

  return (
    <Box p={2}>
      <Paper elevation={2} sx={{ borderRadius: 2, p: 2 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
          <Typography variant="h6">Students</Typography>
          <Box display="flex" gap={1} alignItems="center">
            <TextField
              size="small"
              placeholder="Search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{ startAdornment: (<InputAdornment position="start"><Search /></InputAdornment>) }}
            />
            {/* <Button variant="contained" onClick={handleAddClick}>Add</Button> */}
          </Box>
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" py={4}><CircularProgress /></Box>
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
                    <TableCell><strong>Roll Number</strong></TableCell>
                    <TableCell><strong>Batch</strong></TableCell>
                    <TableCell><strong>Semester</strong></TableCell>
                    {/* <TableCell><strong>Actions</strong></TableCell> */}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredData.slice((page - 1) * rowsPerPage, page * rowsPerPage).map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>{s.name}</TableCell>
                      <TableCell>{s.email}</TableCell>
                      <TableCell>{s.username}</TableCell>
                      <TableCell>{s.rollNo}</TableCell>
                      <TableCell>{s.batch}</TableCell>
                      <TableCell>{s.semester}</TableCell>
                      {/* <TableCell>
                        <IconButton><Visibility /></IconButton>
                        <IconButton onClick={() => handleEditClick(s)}><Edit /></IconButton>
                        <IconButton onClick={() => handleDeleteClick(s)}><Delete /></IconButton>
                      </TableCell> */}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
              <Typography variant="body2">Page {page} of {Math.ceil(filteredData.length / rowsPerPage)}</Typography>
              <Pagination
                count={Math.ceil(filteredData.length / rowsPerPage)}
                page={page}
                onChange={(_, val) => setPage(val)}
                color="primary"
                size="small"
              />
              <Typography variant="body2">Total Students: {filteredData.length}</Typography>
            </Box>
          </>
        )}
      </Paper>

 
      <StudentFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editStudent}
      />

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete <strong>{studentToDelete?.name}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
