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

import type { RootState, AppDispatch } from "../../store/store";
import { useNavigate } from "react-router-dom";
import { fetchTeacherOverview } from "../../store/faculty/OverView";

export default function TeacherDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { data, status, error } = useSelector(
    (state: RootState) => state.teacherOverview 
  );

  useEffect(() => {
    dispatch(fetchTeacherOverview());
  }, [dispatch]);

 
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login/faculty"); 
  };

  return (
    <Box sx={{ bgcolor: "#f5f7fa", height: "100vh", p: 2 }}>
   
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
          <Typography variant="h6">Teacher Overview</Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar />
            <Typography variant="body1">{data?.name}</Typography>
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

      {/* Welcome Card */}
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
          Welcome {data?.name}!
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Role: {data?.role}
        </Typography>
        <Typography variant="subtitle2" color="text.secondary">
          Email: {data?.email}
        </Typography>

        {status === "loading" ? (
          <Typography>Loading...</Typography>
        ) : status === "failed" ? (
          <Typography color="error">Error: {error}</Typography>
        ) : data ? (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 2,
              mt: 2,
            }}
          >
            {/* Total Subjects */}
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
                  <Typography variant="subtitle2">Total Subjects</Typography>
                  <Typography variant="h6">{data.totalSubjects}</Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Classes Assigned */}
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
                  <Typography variant="subtitle2">Assigned Classes</Typography>
                  <Typography variant="h6">
                    {data.assignedClasses.join(", ")}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        ) : null}
      </Box>

      {/* Assigned Subjects Table */}
      {(data?.assignedSubjects?.length ?? 0) > 0 && (
        <Card sx={{ borderRadius: 3, boxShadow: 3, mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Assigned Subjects
            </Typography>
            <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell>
                    <TableCell>Subject Name</TableCell>
                    {/* <TableCell>Semester</TableCell> */}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.assignedSubjects.map((subject, index) => (
                    <TableRow key={index}>
                      <TableCell>{subject.code}</TableCell>
                      <TableCell>{subject.name}</TableCell>
                      {/* <TableCell>{subject.semester}</TableCell> */}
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
