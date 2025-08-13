import React, { useState, useEffect, useContext } from 'react';
import {
  Button, Grid, TextField, Container, FormControl, InputLabel, Select, MenuItem,
  Snackbar, Alert, Box, IconButton, Tooltip
} from '@mui/material';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';
import NavigationDrawer from './NavigationDrawer';
import HomeIcon from '@mui/icons-material/Home';

const CreateFeePayment = () => {
  const { auth } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [gradeOptions, setGradeOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [courseOptions, setCourseOptions] = useState([]);
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [course, setCourse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formData, setFormData] = useState({
    reciept_number: '',
    payment_date: '',
    payment_amount: '',
    student: '',
    teacher: ''
  });

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen);
  };

  // Fetch grades, sections, courses, and teachers
  useEffect(() => {
    setRole(auth.role);
    const fetchData = async () => {
      try {
        // Fetch grades
        const gradeRes = await axios.get('http://192.168.1.14:8000/college/api/get_grade_data/', {
          headers: { Authorization: `Bearer ${auth.access}` }
        });
        setGradeOptions(gradeRes.data || []);

        // Fetch sections
        const sectionRes = await axios.get('http://192.168.1.14:8000/college/api/get_section_data/', {
          headers: { Authorization: `Bearer ${auth.access}` }
        });
        setSectionOptions(sectionRes.data || []);

        // Fetch courses
        const courseRes = await axios.get('http://192.168.1.14:8000/college/api/list_courses/', {
          headers: { Authorization: `Bearer ${auth.access}` }
        });
        setCourseOptions(courseRes.data || []);

        // Fetch teachers
        const teacherRes = await axios.get('http://192.168.1.14:8000/college/api/get_teacher_data/', {
          headers: { Authorization: `Bearer ${auth.access}` }
        });
        console.log('Teachers API response:', teacherRes.data); // Log to inspect data
        // Filter out invalid teacher entries
        const validTeachers = (teacherRes.data || []).filter(
          teacher => teacher && typeof teacher === 'object' && teacher.id && teacher.name
        );
        setTeachers(validTeachers);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch data. Please try again.');
      }
    };
    fetchData();
  }, [auth.access, auth.role]);

  // Fetch students based on selected grade, section, and course
  useEffect(() => {
    const fetchStudents = async () => {
      if (grade && section && course) {
        setLoading(true);
        try {
          const response = await axios.get(
            `http://192.168.1.14:8000/college/api/get_students_by_section_and_grade/?section_id=${section}&grade_id=${grade}&course_id=${course}`,
            {
              headers: { Authorization: `Bearer ${auth.access}` }
            }
          );
          console.log('Students API response:', response.data); // Log to inspect data
          setStudents(response.data || []);
        } catch (error) {
          console.error('Error fetching students:', error);
          setError('Failed to fetch students. Please try again.');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchStudents();
  }, [grade, section, course, auth.access]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await axios.post(
        'http://192.168.1.14:8000/college/api/create_fee_detail/',
        {
          reciept_number: formData.reciept_number,
          payment_date: formData.payment_date,
          payment_amount: formData.payment_amount,
          student: formData.student,
          teacher: formData.teacher
        },
        {
          headers: { Authorization: `Bearer ${auth.access}` }
        }
      );
      setSuccess('Fee payment recorded successfully!');
      setFormData({
        reciept_number: '',
        payment_date: '',
        payment_amount: '',
        student: '',
        teacher: ''
      });
      setGrade('');
      setSection('');
      setCourse('');
      setStudents([]);
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to record fee payment';
      setError(errorMsg);
      console.error('Error recording fee payment:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Box>
        <Tooltip title="Open Navigation" arrow>
          <IconButton color="primary" onClick={handleNavbarClick} sx={{ left: -50, top: 13 }}>
            <HomeIcon sx={{ fontSize: 32 }} />
          </IconButton>
        </Tooltip>
      </Box>
      {renderNavbar()}
      <h1 style={{ textAlign: 'center' }}>Create Fee Payment</h1>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" disabled={loading}>
              <InputLabel id="grade-label">Grade</InputLabel>
              <Select
                labelId="grade-label"
                value={grade}
                label="Grade"
                onChange={(e) => setGrade(e.target.value)}
                required
              >
                <MenuItem value="">Select Grade</MenuItem>
                {gradeOptions.map((g) => (
                  <MenuItem key={g.id} value={g.id}>{g.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" disabled={loading}>
              <InputLabel id="section-label">Section</InputLabel>
              <Select
                labelId="section-label"
                value={section}
                label="Section"
                onChange={(e) => setSection(e.target.value)}
                required
              >
                <MenuItem value="">Select Section</MenuItem>
                {sectionOptions.map((s) => (
                  <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" disabled={loading}>
              <InputLabel id="course-label">Course</InputLabel>
              <Select
                labelId="course-label"
                value={course}
                label="Course"
                onChange={(e) => setCourse(e.target.value)}
                required
              >
                <MenuItem value="">Select Course</MenuItem>
                {courseOptions.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small" disabled={loading || !students.length}>
              <InputLabel id="student-label">Student</InputLabel>
              <Select
                labelId="student-label"
                name="student"
                value={formData.student}
                label="Student"
                onChange={handleInputChange}
                required
              >
                <MenuItem value="">Select a Student</MenuItem>
                {students.map((student) => (
                  <MenuItem key={student.id} value={student.id}>
                    {student.enrollment_number}: {student.student_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small" disabled={loading || !teachers.length}>
              <InputLabel id="teacher-label">Teacher</InputLabel>
              <Select
                labelId="teacher-label"
                name="teacher"
                value={formData.teacher}
                label="Teacher"
                onChange={handleInputChange}
                required
              >
                <MenuItem value="">Select a Teacher</MenuItem>
                {teachers.map((teacher) => (
                  <MenuItem key={teacher.id} value={teacher.id}>
                    {teacher.name || 'Unknown Teacher'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              label="Receipt Number"
              name="reciept_number"
              value={formData.reciept_number}
              onChange={handleInputChange}
              required
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              label="Payment Date"
              name="payment_date"
              type="date"
              value={formData.payment_date}
              onChange={handleInputChange}
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              label="Payment Amount"
              name="payment_amount"
              type="number"
              value={formData.payment_amount}
              onChange={handleInputChange}
              required
            />
          </Grid>
          <Grid item>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
            >
              Submit
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              onClick={() => window.history.back()}
              disabled={loading}
            >
              Cancel
            </Button>
          </Grid>
        </Grid>
      </form>

      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
      </Snackbar>
      <Snackbar open={!!success} autoHideDuration={6000} onClose={() => setSuccess(null)}>
        <Alert severity="success" onClose={() => setSuccess(null)}>{success}</Alert>
      </Snackbar>
    </Container>
  );
};

export default CreateFeePayment;