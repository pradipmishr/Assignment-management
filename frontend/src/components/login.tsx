
import React, { useState } from "react";
import {
  Box,
  Button,
  Typography,
  OutlinedInput,
  InputLabel,
  FormControl,
  InputAdornment,
  IconButton,
  TextField,
  CircularProgress,
  Alert,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../store/store";
import { loginUser } from "../store/Login/loginSlice";

import Logo from "../../public/Image/Sdc.jpg";
import { loginSchema } from "../faculty/validation";
import { toast } from "react-toastify";

interface LoginFormProps {
  isStudent: boolean;
  toggleRole: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ isStudent }) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
    password?: string;
  }>({});

  const handleClickShowPassword = () => setShowPassword((prev) => !prev);

  const handleLogin = async () => {
    const validated = loginSchema.safeParse({ username, password });

    if (!validated.success) {
      const errors = validated.error.flatten().fieldErrors;
      setValidationErrors({
        username: errors.username?.[0],
        password: errors.password?.[0],
      });
      toast.error("Validation failed");
      return;
    }

    setValidationErrors({});

    try {
      const result = await dispatch(loginUser({ username, password }));

      if (loginUser.fulfilled.match(result)) {
        const payload = result.payload;
        toast.success("Login successful");
        if (!payload?.token || !payload?.role) {
          toast.error("Invalid login response");
          return;
        }

        localStorage.setItem("token", payload.token);
        localStorage.setItem("role", payload.role.toUpperCase());

        if (payload.role === "STUDENT") {
          navigate("/student/overview");
        } else if (
          payload.role === "TEACHER" ||
          payload.role === "FACULTY"
        ) {
          navigate("/faculty/overview");
        } else {
          toast.error("Unauthorized role");
        }
      }
    } catch {
      toast.error("Login failed. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        height: "90vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Box
        sx={{
          width: 720,
          height: 480,
          backgroundColor: "#fff",
          borderRadius: 4,
          boxShadow: 3,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* LEFT PANEL */}
        <Box
          sx={{
            width: "40%",
            backgroundColor: "#00b0f0",
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Box component="img" src={Logo} alt="Logo" sx={{ width: 60, mb: 2 }} />
          <Typography variant="h6" fontWeight={700}>
            BIM DEPARTMENT
          </Typography>
          <Typography variant="body2">SHANKAR DEV CAMPUS</Typography>
        </Box>

        {/* RIGHT PANEL */}
        <Box
          sx={{
            flex: 1,
            p: 4,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* USERNAME */}
          <TextField
            label="Enter your username"
            size="small"
            fullWidth
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={!!validationErrors.username}
            helperText={validationErrors.username}
            sx={{ mb: 2 }}
          />

          {/* PASSWORD */}
          <FormControl
            variant="outlined"
            size="small"
            fullWidth
            error={!!validationErrors.password}
            sx={{ mb: 3 }}
          >
            <InputLabel>Password</InputLabel>
            <OutlinedInput
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              label="Password"
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {validationErrors.password && (
              <Typography variant="caption" color="error">
                {validationErrors.password}
              </Typography>
            )}
          </FormControl>

          {/* BUTTON */}
          <Button
            variant="contained"
            fullWidth
            disabled={loading}
            onClick={handleLogin}
            sx={{
              backgroundColor: "#00b0f0",
              fontWeight: "bold",
              fontSize: 16,
              borderRadius: 2,
              textTransform: "none",
              "&:hover": { backgroundColor: "#008ace" },
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Login"
            )}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginForm;
