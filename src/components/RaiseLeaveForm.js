import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box, MenuItem, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const RaiseLeaveForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    id: '',
    user: '',
    reason_for_leave: '',
    date_of_leave: '',
    return_date: '',
    instance_id: ''
  });
  const [users, setUsers] = useState({});
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

const toggleDrawer = (open) => () => {
  setDrawerOpen(open);
};

  const renderNavbar = () => {
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };

  useEffect(() => {
    setRole(auth.role)
    // Fetch users for user dropdown
    const fetchUser = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${auth.access}` }
        };
        const response = await axios.get('http://127.0.0.1:8000/college/api/LoggedinprofileView/', config);
        setUsers(response.data);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUser();

    // Populate form data if editing an existing leave request
    if (location.state?.leave) {
      setFormData({
        id: location.state.leave.id || '',
        user: location.state.leave.user || '',
        reason_for_leave: location.state.leave.reason_for_leave || '',
        date_of_leave: location.state.leave.date_of_leave || '',
        return_date: location.state.leave.return_date || '',
        instance_id: location.state.instance_id || '',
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
        user: formData.user,
        reason_for_leave: formData.reason_for_leave,
        date_of_leave: formData.date_of_leave,
        return_date: formData.return_date,
        instance_id : null
      };

      if (formData.id) {
        // Update existing leave request
        await axios.put(`/api/raiseleaves/${formData.id}/`, payload, config);
        navigate('/leave-list');
      } else {
        // Create new leave request
        const response = await axios.post('http://127.0.0.1:8000/college/api/create_leave_data/', payload, config);
        const { results, instance_id } = response.data;
        // Navigate to approval screen with instance_id and leave data
        navigate('/leave-approval', {
          state: { leave: results, instance_id }
        });
      }
    } catch (error) {
      console.error('Error saving leave request:', error);
      alert('Error saving leave request. Please try again.');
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

        <h1>{formData.id ? 'Edit Leave Request' : 'Raise Leave Request'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="User"
                    variant="standard"
                    name="user"
                    value={formData.user}
                    onChange={handleInputChange}
                    required
                  >
                    
                  <MenuItem key={users.id} value={users.id}>
                        {users.username}
                      </MenuItem>
                  </TextField>
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Reason for Leave"
                    variant="standard"
                    name="reason_for_leave"
                    value={formData.reason_for_leave}
                    onChange={handleInputChange}
                    multiline
                    rows={4}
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
                    label="Date of Leave"
                    variant="standard"
                    name="date_of_leave"
                    type="date"
                    value={formData.date_of_leave}
                    onChange={handleInputChange}
                    required
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Return Date"
                    variant="standard"
                    name="return_date"
                    type="date"
                    value={formData.return_date}
                    onChange={handleInputChange}
                    required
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
                        {formData.id ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/leave-list')}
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

export default RaiseLeaveForm;