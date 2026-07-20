
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Grid,
  CircularProgress,
  Card,
  CardMedia,
  Dialog,
  IconButton,
  Tooltip,
} from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RotateLeftIcon from "@mui/icons-material/RotateLeft";
import RotateRightIcon from "@mui/icons-material/RotateRight";
import DownloadIcon from "@mui/icons-material/Download";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

import EXIF from "exif-js";
import type { AppDispatch, RootState } from "../../store/store";
import { fetchStudentTimesheets } from "../../store/faculty/timesheet";

const StudentEventImages = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { timesheets, loading, error } = useSelector(
    (state: RootState) => state.studentTimesheets
  );

  const images = timesheets.filter((t) => t.imageUrl);

  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    dispatch(fetchStudentTimesheets());
  }, [dispatch]);


  const detectOrientation = (url: string) => {
    const img = new Image();
    img.src = url;
    img.onload = () => {
      EXIF.getData(img, function () {
        const orientation = EXIF.getTag(this, "Orientation");
        if (orientation === 6) setRotation(90);
        else if (orientation === 3) setRotation(180);
        else if (orientation === 8) setRotation(270);
        else setRotation(0);
      });
    };
  };

  const openViewer = (i: number) => {
    setIndex(i);
    setScale(1);
    detectOrientation(images[i].imageUrl!);
    setOpen(true);
  };

  const closeViewer = () => setOpen(false);

  const next = () => openViewer((index + 1) % images.length);
  const prev = () => openViewer((index - 1 + images.length) % images.length);

  const downloadImage = () => {
    const link = document.createElement("a");
    link.href = images[index].imageUrl!;
    link.download = "image.jpg";
    link.click();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) return null;

  return (
    <Box p={2}>
      <Grid container spacing={2}>
        {images.map((t, i) => (
          <Grid item xs={12} sm={6} md={4} key={t.id}>
            <Card
              sx={{
                height: 300,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              onClick={() => openViewer(i)}
            >
              <CardMedia
                component="img"
                image={t.imageUrl}
                alt="Event"
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain", 
                }}
              />
            </Card>
          </Grid>
        ))}
      </Grid>

 
      <Dialog open={open} onClose={closeViewer} maxWidth="xl">
        <Box
          position="relative"
          width="100vw"
          height="100vh"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bgcolor="rgba(0,0,0,0.9)"
        >
          {/* PREVIOUS */}
          <IconButton
            onClick={prev}
            sx={{ color: "white", position: "absolute", left: 20 }}
          >
            <ArrowBackIosNewIcon />
          </IconButton>

          {/* IMAGE */}
          <Box
            component="img"
            src={images[index]?.imageUrl}
            sx={{
              maxWidth: "90%",
              maxHeight: "90%",
              transform: `scale(${scale}) rotate(${rotation}deg)`,
              transition: "transform 0.3s",
            }}
          />

          {/* NEXT */}
          <IconButton
            onClick={next}
            sx={{ color: "white", position: "absolute", right: 20 }}
          >
            <ArrowForwardIosIcon />
          </IconButton>

          {/* TOOLBAR */}
          <Box
            position="absolute"
            bottom={20}
            display="flex"
            gap={1}
            bgcolor="rgba(0,0,0,0.6)"
            p={1}
            borderRadius={2}
          >
            <Tooltip title="Zoom In">
              <IconButton onClick={() => setScale(scale + 0.2)} color="primary">
                <ZoomInIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Zoom Out">
              <IconButton
                onClick={() => setScale(Math.max(1, scale - 0.2))}
                color="primary"
              >
                <ZoomOutIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Rotate Left">
              <IconButton
                onClick={() => setRotation(rotation - 90)}
                color="primary"
              >
                <RotateLeftIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Rotate Right">
              <IconButton
                onClick={() => setRotation(rotation + 90)}
                color="primary"
              >
                <RotateRightIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Download">
              <IconButton onClick={downloadImage} color="primary">
                <DownloadIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
};

export default StudentEventImages;
