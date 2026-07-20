
import { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Alert,
  OutlinedInput,
  InputLabel,
  FormControl,
  InputAdornment,
  IconButton,
  TextField,
  CircularProgress,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../../store/Login/AdminloginSlice';
import type { AppDispatch, RootState } from '../../store/store';
import Logo from '../../../public/Image/Sdc.jpg';
import { adminLoginSchema } from '../../validation';
import { toast } from 'react-toastify';



const LoginForm = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');


  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const handleClickShowPassword = () => setShowPassword((show) => !show);


const handleLogin = async () => {
  const validated = adminLoginSchema.safeParse({
    email,
    password,
  });

  if (!validated.success) {
    const errors = validated.error.flatten().fieldErrors;
    setValidationErrors({
      email: errors.email?.[0],
      password: errors.password?.[0],
    });
    return;
  }

  setValidationErrors({});

  try {
    const resultPayload = await dispatch(loginUser({ username: email, password })).unwrap();
    
    if (resultPayload.role === 'ADMIN') {
      navigate('/admin/overview');
      toast.success("Login Successfully")
    } else {
      toast.error('You are not authorized as ADMIN');
    }
  } catch (error:any) {

    toast.error('Login failed:', error);
  }
};
  return (
    <Box sx={{ height: '90vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 2 }}>
      <Box sx={{ width: 720, height: 480, backgroundColor: '#fff', borderRadius: 4, boxShadow: 3, display: 'flex', overflow: 'hidden' }}>
        

        <Box sx={{ width: '40%', backgroundColor: '#00b0f0', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 2 }}>
          <Box component="img" src={Logo} alt="Logo" sx={{ width: 60, mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>BIM DEPARTMENT</Typography>
          <Typography variant="body2">SHANKER DEV CAMPUS</Typography>
        </Box>

        <Box sx={{ flex: 1, padding: 4, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}+"please check the username and password "</Alert>}


          <TextField
            label="username"
            variant="outlined"
            size="small"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!validationErrors.email}
            helperText={validationErrors.email}
            sx={{ mb: 2 }}
          />

          {/* Password */}
          <FormControl
            variant="outlined"
            size="small"
            fullWidth
            sx={{ mb: 3 }}
            error={!!validationErrors.password}
          >
            <InputLabel htmlFor="password">Password</InputLabel>
            <OutlinedInput
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              label="Password"
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword} edge="end">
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

          <Button
            variant="contained"
            fullWidth
            disabled={loading}
            onClick={handleLogin}
            sx={{
              backgroundColor: '#00b0f0',
              fontWeight: 'bold',
              fontSize: 16,
              borderRadius: 2,
              textTransform: 'none',
              '&:hover': { backgroundColor: '#008ace' },
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Login as Admin'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginForm;
