import React, { useState, useEffect, useContext } from 'react';
import {
  Button, Grid, TextField, Container, FormControl, InputLabel, Select, MenuItem,
  Dialog, DialogTitle, DialogContent, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Tooltip,
  Snackbar, Alert,
  Box
} from '@mui/material';
import { Search as SearchIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const ActionRequiredForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchPhone, setSearchPhone] = useState('');
  const [error, setError] = useState(null);
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [formData, setFormData] = useState({
    enrollment_number: '',
    action_type: '',
    details: '',
    due_date: ''
  });

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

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

  const fetchStudents = async () => {
    setLoading(true);
    setRole(auth.role);
    try {
      const response = await axios.get('http://127.0.0.1:8000/college/api/get_student_data/', {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      setStudents(response.data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Failed to fetch students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    if (location.state?.action) {
      setFormData({
        id: location.state.action.id,
        enrollment_number: location.state.action.student.enrollment_number,
        action_type: location.state.action.action_type,
        details: location.state.action.details,
        due_date: location.state.action.due_date || ''
      });
    }
  }, [location.state]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        // headers: { Authorization: `Bearer ${auth.access}` }
      };
      console.log('Submitting payload:', formData);
      if (location.state?.action?.id) {
        await axios.put('http://127.0.0.1:8000/college/api/manage_action_required/', formData, config);
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/manage_action_required/', formData, config);
      }
      setFormData({ enrollment_number: '', action_type: '', details: '', due_date: '' });
      navigate('/dashboard');
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to save action';
      console.error('Error saving action:', error.response?.data || error.message);
      setError(errorMsg);
    }
  };

  const handleSearchOpen = () => setSearchOpen(true);
  const handleSearchClose = () => {
    setSearchOpen(false);
    setSearchName('');
    setSearchPhone('');
  };

  const handleSelectStudent = (enrollment_number) => {
    setFormData({ ...formData, enrollment_number });
    handleSearchClose();
  };

  const filteredStudents = students.filter(student =>
    (searchName ? student.student_name.toLowerCase().includes(searchName.toLowerCase()) : true) &&
    (searchPhone ? student.phone_number.includes(searchPhone) : true)
  );

  return (
    <Container className="container">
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
      <h1 style={{ textAlign: 'center' }}>{location.state?.action ? 'Edit Action' : 'Add Action'}</h1>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item>
            <FormControl size="small" className="small-input" disabled={loading}>
              <InputLabel id="student-label">Student</InputLabel>
              <Select
                labelId="student-label"
                name="enrollment_number"
                value={formData.enrollment_number}
                label="Student"
                onChange={handleInputChange}
                required
              >
                <MenuItem value="">Select a student</MenuItem>
                {students.map((student) => (
                  <MenuItem key={student.enrollment_number} value={student.enrollment_number}>
                    {student.enrollment_number}: {student.student_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item>
            <IconButton size="small" onClick={fetchStudents} disabled={loading}>
              <RefreshIcon />
            </IconButton>
            <IconButton size="small" onClick={handleSearchOpen}>
              <SearchIcon />
            </IconButton>
          </Grid>
          <Grid item>
            <FormControl size="small" className="small-input">
              <InputLabel id="action-type-label">Action Type</InputLabel>
              <Select
                labelId="action-type-label"
                name="action_type"
                value={formData.action_type}
                label="Action Type"
                onChange={handleInputChange}
                required
              >
                <MenuItem value="TC_APPROVAL">Pending TC Approval</MenuItem>
                <MenuItem value="FEE_DUE">Fee Due</MenuItem>
                <MenuItem value="DISCIPLINARY">Disciplinary Review</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item>
            <TextField
              size="small"
              className="small-input"
              label="Details"
              variant="standard"
              name="details"
              value={formData.details}
              onChange={handleInputChange}
              multiline
              rows={4}
            />
          </Grid>
          <Grid item>
            <TextField
              size="small"
              className="small-input"
              label="Due Date"
              variant="standard"
              name="due_date"
              type="date"
              value={formData.due_date}
              onChange={handleInputChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              className="small-input"
              disabled={loading}
            >
              {location.state?.action ? 'Update' : 'Submit'}
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              className="small-input"
              onClick={() => navigate('/dashboard')}
              disabled={loading}
            >
              Cancel
            </Button>
          </Grid>
        </Grid>
      </form>

      <Dialog open={searchOpen} onClose={handleSearchClose} maxWidth="md" fullWidth>
        <DialogTitle>Search Students</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Search by Name"
                variant="standard"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Search by Phone Number"
                variant="standard"
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
              />
            </Grid>
          </Grid>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Enrollment Number</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Phone Number</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <TableRow key={student.enrollment_number}>
                    <TableCell>{student.enrollment_number}</TableCell>
                    <TableCell>{student.student_name}</TableCell>
                    <TableCell>{student.phone_number}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleSelectStudent(student.enrollment_number)}
                      >
                        Select
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4}>No students found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <Button
            variant="outlined"
            onClick={handleSearchClose}
            sx={{ mt: 2 }}
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>
      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>
      </Snackbar>
    </Container>
  );
};

export default ActionRequiredForm;