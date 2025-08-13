import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box, 
MenuItem, FormControl, InputLabel, Select, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';


const ExamForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    exam_number: '',
    exam_type: '',
    exam_date: '',
    subject: '',
    exam_incharge: '',
    exam_invisilator: ''
  });
  const [subjects, setSubjects] = useState([]);
  const [incharge, setIncharge] = useState([]);
  const [invigilator, setInvigilator] = useState([]);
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
    setRole(auth.role)
    // Fetch subjects and users for dropdowns
    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${auth.access}` } };
        const [subjectsResponse, usersResponse, invigilationRes] = await Promise.all([
          axios.get('http://127.0.0.1:8000/college/api/get_subject_data/', config),
          axios.get('http://127.0.0.1:8000/college/api/get_examincharge_data/', config),
          axios.get('http://127.0.0.1:8000/college/api/get_invigilator_data/', config)
        ]);
        setSubjects(subjectsResponse.data);
        console.log("subjects = "+JSON.stringify(subjectsResponse.data))
        alert("subjects = "+JSON.stringify(subjectsResponse.data))
        setIncharge(usersResponse.data);
        setInvigilator(invigilationRes.data)
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
      }
    };
    fetchData();

    if (location.state?.exam) {
      setFormData({
        ...location.state.exam,
        exam_date: location.state.exam.exam_date.split('T')[0] // Format date for input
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
        subject: formData.subject || null,
        exam_incharge: formData.exam_incharge || null,
        exam_invisilator: formData.exam_invisilator || null
      };
      if (location.state?.exam?.id) {
        await axios.put(`/api/exams/${location.state.exam.id}/`, payload, config);
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/create_exam_data/', payload, config);
      }
      setFormData({ exam_number: '', exam_type: '', exam_date: '', subject: '', exam_incharge: '', exam_invisilator: '' });
      navigate('/examlist');
    } catch (error) {
      console.error('Error saving exam:', error);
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

        <h1>{location.state?.exam ? 'Edit Exam' : 'Add Exam'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Exam Number"
                    variant="standard"
                    name="exam_number"
                    value={formData.exam_number}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Exam Type"
                    variant="standard"
                    name="exam_type"
                    value={formData.exam_type}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Exam Date"
                    variant="standard"
                    name="exam_date"
                    type="date"
                    value={formData.exam_date}
                    onChange={handleInputChange}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </Grid>

            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <FormControl fullWidth variant="standard" size="small">
                    <InputLabel>Subject</InputLabel>
                    <Select
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">None</MenuItem>
                      {subjects.map((subject) => (
                        <MenuItem key={subject.id} value={subject.id}>
                          {subject.subject_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" size="small">
                    <InputLabel>Exam Incharge</InputLabel>
                    <Select
                      name="exam_incharge"
                      value={formData.exam_incharge}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">None</MenuItem>
                      {incharge.map((user) => (
                        <MenuItem key={user.id} value={user.id}>
                          {user.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" size="small">
                    <InputLabel>Exam Invigilator</InputLabel>
                    <Select
                      name="exam_invisilator"
                      value={formData.exam_invisilator}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">None</MenuItem>
                      {invigilator.map((user) => (
                        <MenuItem key={user.id} value={user.id}>
                          {user.name}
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
                        {location.state?.exam ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/examlist')}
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

export default ExamForm;