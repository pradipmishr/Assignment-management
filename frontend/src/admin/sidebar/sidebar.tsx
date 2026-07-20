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

import HomeIcon from "@mui/icons-material/Home";
import TextSnippetIcon from "@mui/icons-material/TextSnippet";
import PeopleIcon from "@mui/icons-material/People";
import LogoutIcon from "@mui/icons-material/Logout";
import ApartmentIcon from "@mui/icons-material/Apartment";
import { PersonAdd } from "@mui/icons-material";

const drawerWidth = 240;

const sidebarIcons = [
  { icon: <HomeIcon />, label: "Overview", path: "/admin/overview" },
  { icon: <TextSnippetIcon />, label: "Assignments", path: "/admin/assignment" },
  { icon: <PeopleIcon />, label: "Students", path: "/admin/student" },
  { icon: <PeopleIcon />, label: "Teacher", path: "/admin/teacher" },
  {icon:<PersonAdd/>,label:"Add Admin",path:"/admin/admin"},
  // { icon: <FolderIcon />, label: "Internal Marks", path: "/internal-marks" },
  // { icon: <ArticleIcon />, label: "Semester Results", path: "/semester-results" },
  // { icon: <FolderOpenIcon />, label: "Download Notes", path: "/download-notes" },
  { icon: <ApartmentIcon />, label: "Time Table", path: "/admin/timesheet" },
  { icon: <PeopleIcon />, label: "Events", path: "/admin/event" },
  { icon: <LogoutIcon />, label: "Logout", path: "/logout" }, 
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

 
  const handleLogout = () => {
    localStorage.removeItem("token"); // or sessionStorage.removeItem("token")
    navigate("/login/admin");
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
            Assigment
          </Typography>
        </Box>
      </Toolbar>

      <List>
        {sidebarIcons.map(({ icon, label, path }, index) => {
          const isActive = location.pathname === path;
          const isLogout = label === "Logout";

          return (
            <ListItem key={index} disablePadding>
              <ListItemButton
                component={isLogout ? "button" : Link}
                to={isLogout ? undefined : path}
                onClick={isLogout ? handleLogout : undefined}
                sx={{
                  backgroundColor: isActive ? "#e0e0e0" : "transparent",
                  "&:hover": {
                    backgroundColor: "#f0f0f0",
                  },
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
