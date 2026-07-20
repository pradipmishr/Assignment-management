
import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import {
  addAdmin,
  fetchAdmins,

  updateAdmin,
  deleteAdmin,
  type Admin,
} from "../../store/Admin/addAdmin";
import { z } from "zod";
import { toast } from "react-toastify";


const addAdminSchema = z.object({
  username: z.string().min(3),
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(5),
});

const updateAdminSchema = addAdminSchema.partial();


const AdminForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { admins, loading, error, successMessage } = useSelector(
    (state: RootState) => state.admin
  );

  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
  });

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Admin>({
    id: 0,
    username: "",
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    dispatch(fetchAdmins());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) dispatch(fetchAdmins());
  }, [successMessage, dispatch]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };


  const handleSubmit = async () => {
    try {
      addAdminSchema.parse(formData);
      await dispatch(addAdmin(formData)).unwrap();
      setOpen(false);
      toast.success("add admin successfully")
    } catch (err: any) {
      setFormError(err?.issues?.[0]?.message || "Failed to add admin");
      toast.error("failed to add")
    }
  };

  const handleEdit = (admin: Admin) => {
    setEditForm({
      id: admin.id!,
      username: admin.username,
      name: admin.name,
      email: admin.email,
      password: "",
    });
    setEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!editForm.id) return;

    const payload: Partial<Admin> = {
      username: editForm.username,
      name: editForm.name,
      email: editForm.email,
    };

    if (editForm.password) payload.password = editForm.password;

    updateAdminSchema.parse(payload);

    await dispatch(
      updateAdmin({
        id: editForm.id,
        data: payload,
      })
    ).unwrap();
  toast.success("admin update successfully")
    setEditOpen(false);
  };


  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this admin?")) return;
    await dispatch(deleteAdmin(id)).unwrap();
    toast.success("admin delete sucessfully")
  };


  return (
    <Box p={3}>
      <Typography variant="h5" fontWeight={600} mb={3}>
        Admin Management
      </Typography>

      <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>
        Add Admin
      </Button>

      {error && <Alert severity="error">{error}</Alert>}
      {successMessage && <Alert severity="success">{successMessage}</Alert>}

      {/* ---------- TABLE ---------- */}
      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><b>Username</b></TableCell>
              <TableCell><b>Name</b></TableCell>
              <TableCell><b>Email</b></TableCell>
              <TableCell><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : (
              admins.map((admin) => (
                <TableRow key={admin.id}>
                  <TableCell>{admin.username}</TableCell>
                  <TableCell>{admin.name}</TableCell>
                  <TableCell>{admin.email}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEdit(admin)}>
                      <Edit />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(admin.id!)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ---------- ADD DIALOG ---------- */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Add Admin</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField label="Username" name="username" onChange={handleChange} />
          <TextField label="Name" name="name" onChange={handleChange} />
          <TextField label="Email" name="email" onChange={handleChange} />
          <TextField label="Password" type="password" name="password" onChange={handleChange} />
          {formError && <Alert severity="error">{formError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---------- EDIT DIALOG ---------- */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth>
        <DialogTitle>Edit Admin</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField name="username" label="Username" value={editForm.username} onChange={handleEditChange} />
          <TextField name="name" label="Name" value={editForm.name} onChange={handleEditChange} />
          <TextField name="email" label="Email" value={editForm.email} onChange={handleEditChange} />
          <TextField
            name="password"
            label="Password"
            type="password"
            value={editForm.password}
            onChange={handleEditChange}
            helperText="Leave blank to keep password"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate}>
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminForm;
