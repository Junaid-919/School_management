import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box, MenuItem, Select, 
  InputLabel, FormControl, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const StudentForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    enrollment_number: '',
    student_name: '',
    gender: '',
    joining_date: '',
    passout_date: '',
    gardian_name: '',
    occupation: '',
    phone_number: '',
    address: '',
    fee_paid: '',
    fee_due: '',
    course: '',
    section: '',
    grade: '',
    photo: null,
  });
  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [grades, setGrades] = useState([]);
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
    // Fetch courses, sections, and grades for dropdowns
    const fetchData = async () => {
      try {
        const [coursesRes, sectionsRes, gradesRes] = await Promise.all([
          axios.get('http://127.0.0.1:8000/college/api/get_course_data/', {
            headers: { Authorization: `Bearer ${auth.access}` }
          }),
          axios.get('http://127.0.0.1:8000/college/api/get_section_data/', {
            headers: { Authorization: `Bearer ${auth.access}` }
          }),
          axios.get('http://127.0.0.1:8000/college/api/get_grade_data/', {
            headers: { Authorization: `Bearer ${auth.access}` }
          })
        ]);
        setCourses(coursesRes.data);
        setSections(sectionsRes.data);
        setGrades(gradesRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();

    if (location.state?.student) {
      setFormData({
        enrollment_number: location.state.student.enrollment_number,
        student_name: location.state.student.student_name,
        gender: location.state.student.gender,
        joining_date: location.state.student.joining_date,
        passout_date: location.state.student.passout_date || '',
        gardian_name: location.state.student.gardian_name,
        occupation: location.state.student.occupation || '',
        phone起身: location.state.student.phone_number,
        address: location.state.student.address,
        fee_paid: location.state.student.fee_paid,
        fee_due: location.state.student.fee_due,
        course: location.state.student.course.id || '',
        section: location.state.student.section.id || '',
        grade: location.state.student.grade.id || '',
        photo: null,
      });
    }
  }, [location.state, auth.access]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, photo: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
       headers: { Authorization: `Bearer ${auth.access}`,
       'Content-Type': 'multipart/form-data' },
      };
      const payload = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'photo' && formData[key]) {
          payload.append(key, formData[key]);
        } else if (formData[key] !== null && formData[key] !== '') {
          payload.append(key, formData[key]);
        }
      });

      if (location.state?.student?.id) {
        await axios.put(`http://127.0.0.1:8000/college/api/update_student_data/${location.state.student.id}/`, payload, config)
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/create_student_data/', payload, config);
      }
      setFormData({
        enrollment_number: '',
        student_name: '',
        gender: '',
        joining_date: '',
        passout_date: '',
        gardian_name: '',
        occupation: '',
        phone_number: '',
        address: '',
        fee_paid: '',
        fee_due: '',
        course: '',
        section: '',
        grade: '',
        photo: null,
      });
      navigate('/studentlist');
    } catch (error) {
      console.error('Error saving student:', error);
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

        <h1>{location.state?.student ? 'Edit Student' : 'Add Student'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Enrollment Number"
                    variant="standard"
                    name="enrollment_number"
                    value={formData.enrollment_number}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Student Name"
                    variant="standard"
                    name="student_name"
                    value={formData.student_name}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Joining Date"
                    variant="standard"
                    name="joining_date"
                    type="date"
                    value={formData.joining_date}
                    onChange={handleInputChange}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Passout Date"
                    variant="standard"
                    name="passout_date"
                    type="date"
                    value={formData.passout_date}
                    onChange={handleInputChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Guardian Name"
                    variant="standard"
                    name="gardian_name"
                    value={formData.gardian_name}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Occupation"
                    variant="standard"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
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
                    label="Phone Number"
                    variant="standard"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Address"
                    variant="standard"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Fee Paid"
                    variant="standard"
                    name="fee_paid"
                    type="number"
                    value={formData.fee_paid}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Fee Due"
                    variant="standard"
                    name="fee_due"
                    type="number"
                    value={formData.fee_due}
                    onChange={handleInputChange}
                    required
                  />
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Course</InputLabel>
                    <Select
                      name="course"
                      value={formData.course}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">
                        <em>Select Course</em>
                      </MenuItem>
                      {courses.map((course) => (
                        <MenuItem key={course.id} value={course.id}>
                          {course.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Section</InputLabel>
                    <Select
                      name="section"
                      value={formData.section}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">
                        <em>Select Section</em>
                      </MenuItem>
                      {sections.map((section) => (
                        <MenuItem key={section.id} value={section.id}>
                          {section.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Grade</InputLabel>
                    <Select
                      name="grade"
                      value={formData.grade}
                      onChange={handleInputChange}
                    >
                      <MenuItem value="">
                        <em>Select Grade</em>
                      </MenuItem>
                      {grades.map((grade) => (
                        <MenuItem key={grade.id} value={grade.id}>
                          {grade.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    variant="standard"
                    name="photo"
                    type="file"
                    onChange={handleFileChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item>
                  <Grid container spacing={2}>
                    <Grid item>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                      >
                        {location.state?.student ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/studentlist')}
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

export default StudentForm;