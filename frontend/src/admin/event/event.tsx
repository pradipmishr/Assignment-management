import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  IconButton,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hook";
import {
  addEvent,
  fetchEvents,
  editEvent,
  deleteEvent,
} from "../../store/Admin/event";
import { z } from "zod";
import { toast } from "react-toastify";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
});

export default function EventsManager() {
  const dispatch = useAppDispatch();
  const { events, loading, error } = useAppSelector((state) => state.events);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    image?: string;
  }>({});

  useEffect(() => {
    dispatch(fetchEvents());
  }, [dispatch]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setImage(null);
    setExistingImageUrl(null);
    setErrors({});
    setEditId(null);
  };

  const validateForm = () => {
    const formData = { title, description };

    const result = eventSchema.safeParse(formData);
    const newErrors: typeof errors = {};

    if (!result.success) {
      for (const issue of result.error.issues) {
        const path0 = issue.path[0];
        if (path0 === "title") newErrors.title = issue.message;
        if (path0 === "description") newErrors.description = issue.message;
      }
    }

    if (!image && !existingImageUrl) {
      newErrors.image = "Image is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const openAddDialog = () => {
    resetForm();
    setAddOpen(true);
  };

  const openEditDialog = (event: (typeof events)[0]) => {
    setEditId(event.id ?? null);
    setTitle(event.title);
    setDescription(event.description);
    setImage(null);
    setExistingImageUrl(event.imageUrl ?? null);
    setErrors({});
    setEditOpen(true);
  };

  const handleAddEvent = () => {
    if (!validateForm()) return;
    if (!image) return;
    try {
       dispatch(addEvent({ title, description, image }));
    setAddOpen(false);
    resetForm();
    toast.success("Event added sucessfully")
    } catch (error:any) {
       toast.error("failed to add event")
    }

   
    
  };

  const handleEditEvent = () => {
    if (!validateForm()) return;
    if (!editId) return;
    try {
       dispatch(editEvent({ id: editId, title, description, image }));
    setEditOpen(false);
    resetForm();
    toast.success("update the event successfully")
    } catch (error:any) {
      toast.error("failed to update")
    }

   
  };
  const openDeleteDialog = (id: number | undefined) => {
    if (!id) return;
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDeleteEvent = () => {
    if (!deleteId) return;
    try {
       dispatch(deleteEvent(deleteId));
    setDeleteOpen(false);
    setDeleteId(null);
    toast.success("event delete sucessfully")
    } catch (error:any) {
      toast.error("failed to delete",error)
    }
   
  };

 
  return (
    <Box sx={{ p: 3, backgroundColor: "#f5f7fb", minHeight: "100vh" }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight={600}>
          Events
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openAddDialog}
        >
          Add
        </Button>
      </Box>

      {loading && (
        <Box textAlign="center" mt={4}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Typography color="error" textAlign="center">
          {error}
        </Typography>
      )}

      <Stack spacing={2}>
        {events.map((event) => (
          <Card key={event.id} sx={{ borderRadius: 3 }}>
            <Box display="flex" p={2} gap={3}>
              {event.imageUrl && (
                <CardMedia
                  component="img"
                  image={event.imageUrl}
                  sx={{ width: 260, borderRadius: 2 }}
                />
              )}
              <CardContent sx={{ flex: 1 }}>
                <Typography variant="h6" fontWeight={600}>
                  {event.title}
                </Typography>
                <Typography variant="body2" mt={1}>
                  {event.description}
                </Typography>
                <Typography variant="caption" display="block" mt={2}>
                  Created by: {event.createdByName}
                </Typography>
              </CardContent>
              <Stack>
                <IconButton
                  color="primary"
                  onClick={() => openEditDialog(event)}
                >
                  <EditIcon />
                </IconButton>
                <IconButton
                  color="error"
                  onClick={() => openDeleteDialog(event.id)}
                >
                  <DeleteIcon />
                </IconButton>
              </Stack>
            </Box>
          </Card>
        ))}
      </Stack>
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete Event</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this event? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteEvent}
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Event Dialog */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth>
        <DialogTitle>Add Event</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Title"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={Boolean(errors.title)}
              helperText={errors.title}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={Boolean(errors.description)}
              helperText={errors.description}
            />

            <Box>
              <Button
                variant="outlined"
                component="label"
                color={errors.image ? "error" : undefined}
              >
                {image ? "Change Image" : "Upload Image"}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) =>
                    setImage(e.target.files ? e.target.files[0] : null)
                  }
                />
              </Button>
              {errors.image && (
                <Typography
                  variant="caption"
                  color="error"
                  mt={0.5}
                  display="block"
                >
                  {errors.image}
                </Typography>
              )}
              {image && (
                <Box mt={2} display="flex" alignItems="center" gap={2}>
                  <img
                    src={URL.createObjectURL(image)}
                    alt="preview"
                    style={{
                      width: 100,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 4,
                    }}
                  />
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => setImage(null)}
                  >
                    Remove
                  </Button>
                </Box>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddEvent}
            disabled={loading}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Event Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth>
        <DialogTitle>Edit Event</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Title"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={Boolean(errors.title)}
              helperText={errors.title}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={Boolean(errors.description)}
              helperText={errors.description}
            />

            <Box>
              <Button
                variant="outlined"
                component="label"
                color={errors.image ? "error" : undefined}
              >
                {image
                  ? "Change Image"
                  : existingImageUrl
                  ? "Change Image"
                  : "Upload Image"}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) =>
                    setImage(e.target.files ? e.target.files[0] : null)
                  }
                />
              </Button>

              {/* Show existing image if no new image selected */}
              {existingImageUrl && !image && (
                <Box mt={2} display="flex" alignItems="center" gap={2}>
                  <img
                    src={existingImageUrl}
                    alt="preview"
                    style={{
                      width: 100,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 4,
                    }}
                  />
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => setExistingImageUrl(null)}
                  >
                    Remove
                  </Button>
                </Box>
              )}

              {/* Show preview if new image selected */}
              {image && (
                <Box mt={2} display="flex" alignItems="center" gap={2}>
                  <img
                    src={URL.createObjectURL(image)}
                    alt="preview"
                    style={{
                      width: 100,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 4,
                    }}
                  />
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => setImage(null)}
                  >
                    Remove
                  </Button>
                </Box>
              )}

              {errors.image && (
                <Typography
                  variant="caption"
                  color="error"
                  mt={0.5}
                  display="block"
                >
                  {errors.image}
                </Typography>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleEditEvent}
            disabled={loading}
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
