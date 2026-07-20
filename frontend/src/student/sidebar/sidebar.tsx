import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import HomeIcon from "@mui/icons-material/Home";

import TextSnippetIcon from "@mui/icons-material/TextSnippet";
import PeopleIcon from "@mui/icons-material/People";

import LogoutIcon from "@mui/icons-material/Logout";
import ApartmentIcon from "@mui/icons-material/Apartment";


import { logout } from "../../store/Login/loginSlice"; 
import type { AppDispatch } from "../../store/store";

const drawerWidth = 240;

const sidebarIcons = [
  { icon: <HomeIcon />, label: "Overview", path: "/student/overview" },
  { icon: <TextSnippetIcon />, label: "Courses", path: "/student/courses" },
  // { icon: <FolderIcon />, label: "Internal Marks", path: "/internal-marks" },
  // { icon: <ArticleIcon />, label: "Semester Results", path: "/semester-results" },
  { icon: <ApartmentIcon />, label: "Time Table", path: "/student/timesheet" },
  { icon: <PeopleIcon />, label: "Events", path: "/student/event" },
  { icon: <LogoutIcon />, label: "Logout", path: "/logout" }, 
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = () => {
    dispatch(logout()); 
    navigate("/login/student", { replace: true }); 
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          backgroundColor: "#f8f9fd",
          color: "#333",
        },
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "center", py: 2 }}>
        <Box display="flex" alignItems="center" flexDirection="column">
          <Typography variant="h6" mt={1}>
            Assignment
          </Typography>
        </Box>
      </Toolbar>

      <List>
        {sidebarIcons.map(({ icon, label, path }, index) => {
          const isActive = location.pathname === path;

          if (label === "Logout") {
            return (
              <ListItem key={index} disablePadding>
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon sx={{ color: "#d32f2f" }}>
                    {icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                      fontWeight: 600,
                      color: "#d32f2f",
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          }

          return (
            <ListItem key={index} disablePadding>
              <ListItemButton
                component={Link}
                to={path}
                sx={{
                  backgroundColor: isActive ? "#e0e0e0" : "transparent",
                  "&:hover": { backgroundColor: "#f0f0f0" },
                }}
              >
                <ListItemIcon sx={{ color: isActive ? "#1976d2" : "#555" }}>
                  {icon}
                </ListItemIcon>
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? "#1976d2" : "#333",
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
}
