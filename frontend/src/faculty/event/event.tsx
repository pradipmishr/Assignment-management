
import React, { useEffect, useState } from "react";
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Box,
  Dialog,
  IconButton,
  Tooltip,
} from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RotateLeftIcon from "@mui/icons-material/RotateLeft";
import RotateRightIcon from "@mui/icons-material/RotateRight";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

import EXIF from "exif-js";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import { fetchEvents } from "../../store/faculty/event";

const FacultyEvents = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { events, loading, error } = useSelector(
    (state: RootState) => state.facultyevents
  );

  const images = events.filter((e) => e.imageUrl);

  // Popup viewer states
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    dispatch(fetchEvents());
  }, [dispatch]);

  // Auto-detect EXIF orientation
    const detectOrientation = (url: string) => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        // exif-js typings expect a different type; cast to any to satisfy TypeScript
        EXIF.getData(img as any, function () {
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

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 3 }}>
        {error}
      </Alert>
    );
  }

  return (
    <>
      <Grid container spacing={3}>
        {events.map((event) => (
          <Grid item xs={12} sm={6} md={2} key={event.id}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                borderRadius: 3,
                boxShadow: 3,
              }}
            >
              {/* IMAGE clickable to open popup */}
              <CardMedia
                component="img"
                height="180"
                image={event.imageUrl || "/placeholder-event.jpg"}
                alt={event.title}
                sx={{ cursor: event.imageUrl ? "pointer" : "default", objectFit: "contain" }}
                onClick={() => {
                  if (event.imageUrl) {
                    const imageIndex = images.findIndex((img) => img.id === event.id);
                    if (imageIndex >= 0) openViewer(imageIndex);
                  }
                }}
              />

              {/* CONTENT */}
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  {event.title}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mb: 1,
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {event.description}
                </Typography>

                {event.createdByName && (
                  <Typography variant="caption" color="text.secondary">
                    By {event.createdByName}
                  </Typography>
                )}

                {event.createdAt && (
                  <Typography variant="caption" display="block" color="text.secondary">
                    {new Date(event.createdAt).toLocaleDateString()}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* FULLSCREEN VIEWER DIALOG */}
      <Dialog open={open} onClose={closeViewer} maxWidth="xl">
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          bgcolor="rgba(0,0,0,0.9)"
          position="relative"
          width="100vw"
          height="100vh"
        >
          {/* PREV */}
          <IconButton onClick={prev} sx={{ color: "white", position: "absolute", left: 20 }}>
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
          <IconButton onClick={next} sx={{ color: "white", position: "absolute", right: 20 }}>
            <ArrowForwardIosIcon />
          </IconButton>

          {/* TOOLBAR */}
          <Box position="absolute" bottom={20} display="flex" gap={1}>
            <Tooltip title="Zoom In">
              <IconButton onClick={() => setScale(scale + 0.2)} color="primary">
                <ZoomInIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Zoom Out">
              <IconButton onClick={() => setScale(Math.max(1, scale - 0.2))} color="primary">
                <ZoomOutIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Rotate Left">
              <IconButton onClick={() => setRotation(rotation - 90)} color="primary">
                <RotateLeftIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Rotate Right">
              <IconButton onClick={() => setRotation(rotation + 90)} color="primary">
                <RotateRightIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Dialog>
    </>
  );
};

export default FacultyEvents;
