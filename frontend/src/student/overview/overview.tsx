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
  CircularProgress,
  Alert,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  Paper,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../../store/store";
import { fetchStudentOverview } from "../../store/student/overview";
import { fetchStudentCourses } from "../../store/student/course";
import { logout } from "../../store/Login/loginSlice";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

  const { overview, loading, error } = useSelector(
    (state: RootState) => state.studentOverview
  );
  const {
    data: courses,
    status: coursesStatus,
    error: coursesError,
  } = useSelector((state: RootState) => state.studentCourses);

  useEffect(() => {
    dispatch(fetchStudentOverview());
    dispatch(fetchStudentCourses());
  }, [dispatch]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box mt={4}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!overview) return null;
   const handleLogout = () => {
      dispatch(logout()); 
      navigate("/login/student", { replace: true }); 
    };

  return (
    <Box sx={{ flexGrow: 1, bgcolor: "#f5f7fa", minHeight: "100vh", p: 4 }}>
      {/* Top Navigation */}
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
            <Typography variant="body1">{overview.name}</Typography>
            <Button variant="contained" size="small" color="info" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      {/* Welcome Section */}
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
          Welcome {overview.name}
        </Typography>
      
      </Box>

      {/* Profile & Details */}
      <Box display="flex" flexWrap="wrap" gap={2}>
        {/* Profile */}
        <Card sx={{ flex: "1 1 30%" }}>
          <CardContent sx={{ textAlign: "center" }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                mx: "auto",
                mb: 2,
                bgcolor: "#ffc107",
              }}
            >
              <PersonIcon fontSize="large" />
            </Avatar>
            <Typography variant="h6">{overview.name}</Typography>
            <Typography variant="body2">
              {overview.rollNumber ?? "-"}
            </Typography>
          </CardContent>
        </Card>

        {/* Personal Details */}
        <Card sx={{ flex: "1 1 65%" }}>
          <CardContent sx={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            <Box flex="1 1 45%">
              <Typography>
                <strong>Department:</strong> BIM
              </Typography>
              <Typography>
                <strong>Semester:</strong> {overview.semester ?? "-"}
              </Typography>
              <Typography>
                <strong>Batch:</strong> {overview.batch ?? "-"}
              </Typography>
            </Box>
            <Box flex="1 1 45%">
              <Typography>
                <strong>Email:</strong> {overview.email ?? "-"}
              </Typography>
            </Box>
          </CardContent>
        </Card>
        {/* Student Courses */}
        <Box mt={4}>
          {coursesStatus === "loading" && (
            <Box display="flex" justifyContent="center" mt={2}>
              <CircularProgress />
            </Box>
          )}

          {coursesError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {coursesError}
            </Alert>
          )}

          {courses.length > 0 && (
            <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Enrolled Courses
                </Typography>

                <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Code</TableCell>
                        <TableCell>Course Name</TableCell>
                        <TableCell>Semester</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {courses.map((course) => (
                        <TableRow key={course.id}>
                          <TableCell>{course.code}</TableCell>
                          <TableCell>{course.name}</TableCell>
                          <TableCell>{course.semester}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>
    </Box>
  );
}
