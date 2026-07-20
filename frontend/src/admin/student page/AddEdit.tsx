
import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, MenuItem, Box
} from '@mui/material';
import type { Student } from '../../store/Admin/student';
import { createStudentSchema, updateStudentSchema } from '../../validation';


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

  const [errors, setErrors] = useState<Record<string, string>>({});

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
    setErrors({});
  }, [initialData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    const schema = initialData ? updateStudentSchema : createStudentSchema;

    const validation = schema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      const formattedErrors: Record<string, string> = {};
  
      (Object.keys(fieldErrors) as Array<keyof typeof fieldErrors>).forEach((key) => {
        formattedErrors[key as string] = fieldErrors[key]?.[0] || '';
      });

      setErrors(formattedErrors);
      return;
    }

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
          <TextField
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            fullWidth
          />

          <TextField
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            fullWidth
          />

          <TextField
            label="Username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            error={!!errors.username}
            helperText={errors.username}
            fullWidth
          />

          <TextField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            error={!!errors.password}
            helperText={errors.password}
            fullWidth
            required={!initialData}
          />

          <TextField
            label="Roll Number"
            name="rollNo"
            value={formData.rollNo}
            onChange={handleChange}
            error={!!errors.rollNo}
            helperText={errors.rollNo}
            fullWidth
          />

          <TextField
            label="Batch"
            name="batch"
            value={formData.batch}
            onChange={handleChange}
            error={!!errors.batch}
            helperText={errors.batch}
            fullWidth
          />

          <TextField
            select
            label="Semester"
            name="semester"
            value={formData.semester}
            onChange={handleChange}
            error={!!errors.semester}
            helperText={errors.semester}
            fullWidth
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <MenuItem key={num} value={num.toString()}>
                {num}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          {initialData ? 'Update' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StudentFormDialog;
