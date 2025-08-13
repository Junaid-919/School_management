import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box, MenuItem, Select, InputLabel, FormControl, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const CourseForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    duration_years: '',
    running_academic_year: '',
    fee_structure: ''
  });
  const [feeStructures, setFeeStructures] = useState([]);
    const [role, setRole] = useState('');
    const [drawerOpen, setDrawerOpen] = useState(false);

      const toggleDrawer = (open) => () => {
        setDrawerOpen(open);
      };
    
      const renderNavbar = () => {
        if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
        return null;
      };
    
      const handleNavbarClick = () => {
        setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
      };

  useEffect(() => {
    setRole(auth.role);
    // Fetch fee structures for dropdown
    const fetchFeeStructures = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/college/api/get_fee_data/', {
          headers: { Authorization: `Bearer ${auth.access}` }
        });
        setFeeStructures(response.data);
      } catch (error) {
        console.error('Error fetching fee structures:', error);
      }
    };

    fetchFeeStructures();

    if (location.state?.course) {
      setFormData({
        name: location.state.course.name,
        duration_years: location.state.course.duration_years,
        running_academic_year: location.state.course.running_academic_year,
        fee_structure: location.state.course.fee_structure.id || ''
      });
    }
  }, [location.state, auth.access]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: { Authorization: `Bearer ${auth.access}` }
      };
      const payload = {
        ...formData,
        fee_structure: parseInt(formData.fee_structure) // Ensure fee_structure is sent as an ID
      };
      if (location.state?.course?.id) {
        await axios.put(`/api/courses/${location.state.course.id}/`, payload, config);
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/create_course_data/', payload, config);
      }
      setFormData({
        name: '',
        duration_years: '',
        running_academic_year: '',
        fee_structure: ''
      });
      navigate('/courselist');
    } catch (error) {
      console.error('Error saving course:', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', minHeight: '100vh', padding: 2 }}>
      <Container maxWidth="sm" className="container">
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


        <h1>{location.state?.course ? 'Edit Course' : 'Add Course'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Course Name"
                    variant="standard"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Duration (Years)"
                    variant="standard"
                    name="duration_years"
                    type="text"
                    value={formData.duration_years}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Running Academic Year"
                    variant="standard"
                    name="running_academic_year"
                    type="number"
                    value={formData.running_academic_year}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Fee Structure</InputLabel>
                    <Select
                      name="fee_structure"
                      value={formData.fee_structure}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">
                        <em>Select Fee Structure</em>
                      </MenuItem>
                      {feeStructures.map((fs) => (
                        <MenuItem key={fs.id} value={fs.id}>
                          {`${fs.seat_type} - ${fs.payment_method}`}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <Grid container spacing={2}>
                    <Grid item>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                      >
                        {location.state?.course ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/courselist')}
                      >
                        Cancel
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </form>
      </Container>
    </Box>
  );
};

export default CourseForm;