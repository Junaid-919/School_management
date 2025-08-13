import React, { useContext, useState, useEffect } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  Divider,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { styled } from '@mui/material/styles';
import { format } from 'date-fns';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';





const StyledCard = styled(Card)(({ theme }) => ({
  marginTop: theme.spacing(4),
  padding: theme.spacing(3),
  boxShadow: theme.shadows[5],
  borderRadius: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
}));

const StyledButton = styled(Button)(({ theme }) => ({
  marginTop: theme.spacing(2),
  borderRadius: theme.spacing(1),
  padding: theme.spacing(1, 4),
}));

const TCScreen = () => {
  const { auth } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    student: '',
    tcNumber: '',
    issuedDate: null,
    reasonForLeaving: '',
    lastClassAttended: '',
    conduct: '',
    remarks: '',
    issuedBy: '',
  });
  const [errors, setErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState(null);
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };

  useEffect(() => {
    setRole(auth.role)
  })

  const validateForm = () => {
    const newErrors = {};
    if (!auth?.token) newErrors.auth = 'Authentication token is required. Please log in.';
    if (!formData.student) newErrors.student = 'Student Name is required';
    if (!formData.tcNumber) newErrors.tcNumber = 'TC Number is required';
    if (!formData.issuedDate) newErrors.issuedDate = 'Issued Date is required';
    if (!formData.reasonForLeaving) newErrors.reasonForLeaving = 'Reason for Leaving is required';
    if (!formData.lastClassAttended) newErrors.lastClassAttended = 'Last Class Attended is required';
    if (!formData.conduct) newErrors.conduct = 'Conduct is required';
    if (!formData.issuedBy) newErrors.issuedBy = 'Issued By is required';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleDateChange = (date) => {
    setFormData((prev) => ({ ...prev, issuedDate: date }));
    setErrors((prev) => ({ ...prev, issuedDate: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.auth) {
        setSubmitStatus({ type: 'error', message: validationErrors.auth });
      }
      return;
    }

    try {
      const formattedData = {
        ...formData,
        issuedDate: formData.issuedDate ? format(formData.issuedDate, 'yyyy-MM-dd') : null,
      };

      const response = await fetch('http://192.168.1.14:8000/college/api/create_tc_data/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.access}`,
        },
        body: JSON.stringify(formattedData),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized: Invalid or expired token');
        }
        throw new Error('Failed to submit transfer certificate data');
      }

      const result = await response.json();
      setSubmitStatus({ type: 'success', message: 'Transfer certificate submitted successfully!' });
      setFormData({
        student: '',
        tcNumber: '',
        issuedDate: null,
        reasonForLeaving: '',
        lastClassAttended: '',
        conduct: '',
        remarks: '',
        issuedBy: '',
      });
    } catch (error) {
      setSubmitStatus({ type: 'error', message: error.message || 'An error occurred while submitting' });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="md">
              <Box>
                <Tooltip title="Open Navigation" arrow>
                  <IconButton
                    color="primary"
                    onClick={handleNavbarClick}
                    sx={{ left: -50, top: 13 }}
                  >
                    <HomeIcon sx={{ fontSize: 32 }} />
                  </IconButton>
                </Tooltip>
              </Box>
              {renderNavbar()}

            <Typography variant="h4" align="center" gutterBottom color="primary">
              Transfer Certificate
            </Typography>
            {submitStatus && (
              <Alert severity={submitStatus.type} sx={{ mb: 2 }}>
                {submitStatus.message}
              </Alert>
            )}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Student Name"
                    name="student"
                    value={formData.student}
                    onChange={handleChange}
                    variant="outlined"
                    required
                    error={!!errors.student}
                    helperText={errors.student}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="TC Number"
                    name="tcNumber"
                    value={formData.tcNumber}
                    onChange={handleChange}
                    variant="outlined"
                    required
                    error={!!errors.tcNumber}
                    helperText={errors.tcNumber}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Issued Date"
                    value={formData.issuedDate}
                    onChange={handleDateChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        variant="outlined"
                        required
                        error={!!errors.issuedDate}
                        helperText={errors.issuedDate}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Reason for Leaving"
                    name="reasonForLeaving"
                    value={formData.reasonForLeaving}
                    onChange={handleChange}
                    variant="outlined"
                    required
                    error={!!errors.reasonForLeaving}
                    helperText={errors.reasonForLeaving}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Last Class Attended"
                    name="lastClassAttended"
                    value={formData.lastClassAttended}
                    onChange={handleChange}
                    variant="outlined"
                    required
                    error={!!errors.lastClassAttended}
                    helperText={errors.lastClassAttended}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Conduct"
                    name="conduct"
                    value={formData.conduct}
                    onChange={handleChange}
                    variant="outlined"
                    required
                    error={!!errors.conduct}
                    helperText={errors.conduct}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Remarks"
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleChange}
                    variant="outlined"
                    multiline
                    rows={4}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Issued By"
                    name="issuedBy"
                    value={formData.issuedBy}
                    onChange={handleChange}
                    variant="outlined"
                    required
                    error={!!errors.issuedBy}
                    helperText={errors.issuedBy}
                  />
                </Grid>
              </Grid>
              <Box display="flex" justifyContent="center">
                <StyledButton variant="contained" color="primary" type="submit">
                  Submit
                </StyledButton>
              </Box>
            </form>
      </Container>
    </LocalizationProvider>
  );
};

export default TCScreen;