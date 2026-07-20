import { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
  TextField,
  InputAdornment,
  Pagination,
  Button,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store/store";
import { fetchTeacherCourses, type Course } from "../../store/faculty/coueses";
import { useNavigate } from "react-router-dom";

const rowsPerPage = 5;

export default function CoursesTable() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { courses, loading, error } = useSelector(
    (state: RootState) => state.teacherCourses
  );

  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    dispatch(fetchTeacherCourses());
  }, [dispatch]);

  const filteredCourses = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(searchText.toLowerCase()) ||
      c.code.toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedData = filteredCourses.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return (
    <Box p={2}>
      <Paper elevation={2} sx={{ borderRadius: 2, p: 2 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Typography variant="h6">My Courses</Typography>

          <TextField
            size="small"
            placeholder="Search by code or name"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Code</strong></TableCell>
                    <TableCell><strong>Name</strong></TableCell>
                    <TableCell><strong>Description</strong></TableCell>
                    <TableCell><strong>Semester</strong></TableCell>
                    <TableCell><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No courses found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedData.map((course: Course) => (
                      <TableRow key={course.id}>
                        <TableCell>{course.code}</TableCell>
                        <TableCell>{course.name}</TableCell>
                        <TableCell>{course.description || "-"}</TableCell>
                        <TableCell>{course.semester}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() =>
                              navigate(`/faculty/assignment/${course.code}`)
                            }
                          >
                            Assignment
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() =>
                              navigate(`/faculty/studymaterials/${course.code}`)
                            }
                          >
                            Study Materials
                          </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Box
              display="flex"
              justifyContent="space-between"
              mt={2}
            >
              <Typography variant="body2">
                Page {page} of{" "}
                {Math.ceil(filteredCourses.length / rowsPerPage)}
              </Typography>

              <Pagination
                count={Math.ceil(filteredCourses.length / rowsPerPage)}
                page={page}
                onChange={(_, v) => setPage(v)}
                size="small"
              />

              <Typography variant="body2">
                Total: {filteredCourses.length}
              </Typography>
            </Box>
          </>
        )}
      </Paper>
    </Box>
  );
}
