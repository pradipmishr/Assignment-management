import { useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Avatar,
  Button,
  Box,
  Card,
  CardContent,
  TableContainer,
  TableRow,
  TableBody,
  Table,
  TableCell,
  TableHead,
  Paper,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import { useDispatch, useSelector } from "react-redux";
import { fetchOverview } from "../../store/Admin/OverView";
import type { RootState, AppDispatch } from "../../store/store";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { data, status, error } = useSelector(
    (state: RootState) => state.adminOverview
  );

  useEffect(() => {
    dispatch(fetchOverview());
  }, [dispatch]);


  const handleLogout = () => {
    localStorage.removeItem("token"); 
    navigate("/login/admin"); 
  };

  return (
    <Box sx={{ bgcolor: "#f5f7fa", height: "100vh", p: 2 }}>
      {/* AppBar */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backgroundColor: "#e9edf3",
          color: "black",
          borderRadius: 2,
          mb: 2,
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h6">Overview</Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar />
            <Typography variant="body1">{data?.username}</Typography>
            <Button
              variant="contained"
              size="small"
              color="info"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        sx={{
          backgroundColor: "white",
          borderRadius: 2,
          p: 2,
          mb: 2,
          boxShadow: 1,
        }}
      >
        <Typography variant="h6" mb={2}>
          Welcome {data?.username}!
        </Typography>

        {status === "loading" ? (
          <Typography>Loading...</Typography>
        ) : status === "failed" ? (
          <Typography color="error">Error loading overview: {error}</Typography>
        ) : data ? (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Card
              sx={{
                flex: "1 1 30%",
                minWidth: "200px",
                border: "2px solid #00bfff",
                borderRadius: 3,
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  justifyContent: "center",
                }}
              >
                <SchoolIcon fontSize="large" />
                <Box textAlign="center">
                  <Typography variant="subtitle2">Total Students</Typography>
                  <Typography variant="h6">{data.totalStudents}</Typography>
                </Box>
              </CardContent>
            </Card>

            <Card
              sx={{
                flex: "1 1 30%",
                minWidth: "200px",
                border: "2px solid #00bfff",
                borderRadius: 3,
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  justifyContent: "center",
                }}
              >
                <PersonIcon fontSize="large" />
                <Box textAlign="center">
                  <Typography variant="subtitle2">Total Teachers</Typography>
                  <Typography variant="h6">{data.totalTeachers}</Typography>
                </Box>
              </CardContent>
            </Card>

            <Card
              sx={{
                flex: "1 1 30%",
                minWidth: "200px",
                border: "2px solid #00bfff",
                borderRadius: 3,
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  justifyContent: "center",
                }}
              >
                <PersonIcon fontSize="large" />
                <Box textAlign="center">
                  <Typography variant="subtitle2">Total Admins</Typography>
                  <Typography variant="h6">{data.totalAdmin}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        ) : null}
      </Box>

      {(data?.batchOverview?.length ?? 0) > 0 && (
        <Card sx={{ borderRadius: 3, boxShadow: 3, mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Batch Overview
            </Typography>
            <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Index</TableCell>
                    <TableCell>Batch</TableCell>
                    <TableCell>Number of Students</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.batchOverview.map((batch, index) => (
                    <TableRow key={index}>
                      <TableCell>{batch.index}</TableCell>
                      <TableCell>{batch.batch}</TableCell>
                      <TableCell>{batch.numberOfStudents}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
