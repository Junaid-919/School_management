import React, { useContext,useState, useEffect } from 'react';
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
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Alert,
  IconButton,
  Tooltip
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { styled } from '@mui/material/styles';
import { format } from 'date-fns';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';
import axios from 'axios';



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

const DisciplinaryRecords = () => {
    


  const [formData, setFormData] = useState({
    student: '',
    reported_by: '',
    incident_date: null,
    description: '',
    action_taken: '',
    severity: '',
    remarks: '',
  });
  const [errors, setErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState(null);
  const [role, setRole] = useState('');
  const { auth } = useContext(AuthContext);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  useEffect(() => {
    setRole(auth.role)
  }, [])
  
  const renderNavbar = () => {
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };
  
    const handleNavbarClick = () => {
      setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
    };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleDateChange = (date) => {
    setFormData((prev) => ({ ...prev, incident_date: date }));
    setErrors((prev) => ({ ...prev, incident_date: '' }));
  };

  const handleSubmit = async (e) => {
    alert("button is clicked")
    e.preventDefault();
    // const validationErrors = validateForm();
    // if (Object.keys(validationErrors).length > 0) {
    //   setErrors(validationErrors);
    //   return;
    // }

    try {
      alert("123 = " + auth.role)
      const formattedData = {
        ...formData,
        incident_date: formData.incident_date ? format(formData.incident_date, 'yyyy-MM-dd') : null,
      };
      alert("jfvdfhv")

      const response = await axios.post('http://127.0.0.1:8000/college/api/create_disciplinary_record_data/', formattedData, {
        headers: { Authorization: `Bearer ${auth.access}` }
      });


      const result = await response.json();
      setSubmitStatus({ type: 'success', message: 'Disciplinary record submitted successfully!' });
      setFormData({
        student: '',
        reported_by: '',
        incident_date: null,
        description: '',
        action_taken: '',
        severity: '',
        remarks: '',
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
              Disciplinary Records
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
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Reported By"
                    name="reported_by"
                    value={formData.reported_by}
                    onChange={handleChange}
                    variant="outlined"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Incident Date"
                    value={formData.incident_date}
                    onChange={handleDateChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    variant="outlined"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Action Taken"
                    name="action_taken"
                    value={formData.action_taken}
                    onChange={handleChange}
                    variant="outlined"
                    required

                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required>
                    <InputLabel>Severity</InputLabel>
                    <Select
                      label="Severity"
                      name="severity"
                      value={formData.severity}
                      onChange={handleChange}
                    >
                      <MenuItem value="minor">Minor</MenuItem>
                      <MenuItem value="major">Major</MenuItem>
                      <MenuItem value="severe">severe</MenuItem>
                    </Select>
                  </FormControl>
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
              </Grid>
              <Box display="flex" justifyContent="center">
                <Button variant="contained" color="primary" onClick={handleSubmit}>
                  Submit
                </Button>
              </Box>
            </form>
      </Container>
    </LocalizationProvider>
  );
};

export default DisciplinaryRecords;