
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
  Stack,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RotateLeftIcon from "@mui/icons-material/RotateLeft";
import RotateRightIcon from "@mui/icons-material/RotateRight";
import DownloadIcon from "@mui/icons-material/Download";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hook";
import {
  addTimesheet,
  fetchTimesheets,
  updateTimesheet,
  deleteTimesheet,
} from "../../store/Admin/timesheet";
import { z } from "zod";
import { toast } from "react-toastify";


const timesheetSchema = z.object({
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.type.startsWith("image/"), "Only image files are allowed")
    .refine((file) => file.size <= 5 * 1024 * 1024, "File size must be less than 5MB"),
});


export default function TimesheetsManager() {
  const dispatch = useAppDispatch();
  const { timesheets, loading, error } = useAppSelector(
    (state) => state.timesheets
  );

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ file?: string }>({});

 
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotate, setRotate] = useState(0);

  const imageList = timesheets
    .map((t) => t.imageUrl)
    .filter(Boolean) as string[];

  useEffect(() => {
    dispatch(fetchTimesheets());
  }, [dispatch]);


  const resetForm = () => {
    setFile(null);
    setExistingFileUrl(null);
    setSelectedId(null);
    setErrors({});
  };

  const validateForm = () => {
    const result = timesheetSchema.safeParse({ file });
    if (!result.success) {
      setErrors({ file: result.error.issues[0].message });
      return false;
    }
    return true;
  };


  const openPreview = (url: string) => {
    setPreviewIndex(imageList.indexOf(url));
    setZoom(1);
    setRotate(0);
    setPreviewOpen(true);
  };


  const handleAdd = () => {
    if (!validateForm() || !file) return;
    dispatch(addTimesheet(file));
    setAddOpen(false);
    resetForm();
    toast.success("timesheet added sucessfully")
  };

  const handleUpdate = () => {
    if (selectedId === null) {
      toast.error("No timesheet selected for update");
      return;
    }
    if (!file) {
      toast.error("Please select a file to update");
      return;
    }
    dispatch(updateTimesheet({ id: selectedId, file: file }));
    setEditOpen(false);
    resetForm();
    toast.success("timesheet update successfully")
  };

  const handleDelete = () => {
    if (!selectedId) return;
    dispatch(deleteTimesheet(selectedId));
    setDeleteOpen(false);
    setSelectedId(null);
    toast.success("timesheet delete successfully")
  };

 
  return (
    <Box sx={{ p: 3, backgroundColor: "#f5f7fb", minHeight: "100vh" }}>
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h6" fontWeight={600}>
          Timesheets
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            resetForm();
            setAddOpen(true);
          }}
        >
          Add
        </Button>
      </Box>

      {loading && <CircularProgress />}
      {error && <Typography color="error">{error}</Typography>}

      {/* LIST */}
      <Stack spacing={2}>
        {timesheets.map((ts) => (
          <Card key={ts.id} sx={{ borderRadius: 3 }}>
            <Box display="flex" alignItems="center" p={2} gap={3}>
              {ts.imageUrl && (
                <CardMedia
                  component="img"
                  image={ts.imageUrl}
                  onClick={() => openPreview(ts.imageUrl!)}
                  sx={{
                    width: 220,
                    height: 140,
                    objectFit: "contain",
                    backgroundColor: "#f1f1f1",
                    borderRadius: 2,
                    cursor: "zoom-in",
                  }}
                />
              )}

              <CardContent sx={{ flex: 1 }}>
                <Typography variant="body2">
                  Uploaded by: {ts.uploadedBy}
                </Typography>
              </CardContent>

              <Stack>
                <IconButton
                  color="primary"
                  onClick={() => {
                    setSelectedId(ts.id ?? null);
                    setExistingFileUrl(ts.imageUrl ?? null);
                    setEditOpen(true);
                  }}
                >
                  <EditIcon />
                </IconButton>

                <IconButton
                  color="error"
                  onClick={() => {
                    setSelectedId(ts.id ?? null);
                    setDeleteOpen(true);
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </Stack>
            </Box>
          </Card>
        ))}
      </Stack>

    
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Image Preview</DialogTitle>

        <DialogContent
          sx={{
            backgroundColor: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "70vh",
          }}
        >
          <Box
            component="img"
            src={imageList[previewIndex]}
            sx={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              transform: `scale(${zoom}) rotate(${rotate}deg)`,
            }}
          />
        </DialogContent>

        <DialogActions sx={{ justifyContent: "space-between" }}>
          <Stack direction="row">
            <IconButton disabled={previewIndex === 0} onClick={() => setPreviewIndex(p => p - 1)}>
              <ArrowBackIcon />
            </IconButton>
            <IconButton
              disabled={previewIndex === imageList.length - 1}
              onClick={() => setPreviewIndex(p => p + 1)}
            >
              <ArrowForwardIcon />
            </IconButton>
          </Stack>

          <Stack direction="row">
            <IconButton onClick={() => setZoom(z => z + 0.2)}><ZoomInIcon /></IconButton>
            <IconButton onClick={() => setZoom(z => Math.max(1, z - 0.2))}><ZoomOutIcon /></IconButton>
            <IconButton onClick={() => setRotate(r => r - 90)}><RotateLeftIcon /></IconButton>
            <IconButton onClick={() => setRotate(r => r + 90)}><RotateRightIcon /></IconButton>
            <IconButton component="a" href={imageList[previewIndex]} download>
              <DownloadIcon />
            </IconButton>
          </Stack>
        </DialogActions>
      </Dialog>

   
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth>
        <DialogTitle>Add Timesheet</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Button variant="outlined" component="label">
              Upload File
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setErrors({});
                }}
              />
            </Button>

            {errors.file && (
              <Typography variant="caption" color="error">
                {errors.file}
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>Add</Button>
        </DialogActions>
      </Dialog>


      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth>
        <DialogTitle>Edit Timesheet</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Button variant="outlined" component="label">
              Change File
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setErrors({});
                }}
              />
            </Button>

            {existingFileUrl && !file && (
              <img src={existingFileUrl} width={100} />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate}>Update</Button>
        </DialogActions>
      </Dialog>


      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete Timesheet</DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
