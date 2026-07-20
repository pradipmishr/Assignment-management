import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, MenuItem, Box
} from '@mui/material';
import type { Student } from '../../store/Admin/student';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Student) => void;
  initialData?: Student | null;
}

const StudentFormDialog: React.FC<Props> = ({ open, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<Student>({
    name: '',
    email: '',
    username: '',
    password: '',
    rollNo: '',
    batch: '',
    semester: '',
  });

  useEffect(() => {
    setFormData(initialData || {
      name: '',
      email: '',
      username: '',
      password: '',
      rollNo: '',
      batch: '',
      semester: '',
    });
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    const submitData = { ...formData };
    if (!submitData.password && initialData) delete submitData.password; 
    if (initialData?.id) submitData.id = initialData.id; 
    onSubmit(submitData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? 'Edit Student' : 'Add Student'}</DialogTitle>
      <DialogContent dividers>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField label="Name" name="name" value={formData.name} onChange={handleChange} fullWidth required />
          <TextField label="Email" name="email" value={formData.email} onChange={handleChange} fullWidth required />
          <TextField label="Username" name="username" value={formData.username} onChange={handleChange} fullWidth required />
          <TextField label="Password" name="password" type="password" value={formData.password} onChange={handleChange} fullWidth required={!initialData} />
          <TextField label="Roll Number" name="rollNo" value={formData.rollNo} onChange={handleChange} fullWidth required />
          <TextField label="Batch" name="batch" value={formData.batch} onChange={handleChange} fullWidth placeholder="e.g. 2019-2022" />
          <TextField select label="Semester" name="semester" value={formData.semester} onChange={handleChange} fullWidth>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <MenuItem key={num} value={num.toString()}>{num}</MenuItem>
            ))}
          </TextField>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">{initialData ? 'Update' : 'Add'}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default StudentFormDialog;
