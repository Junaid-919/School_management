import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const TeacherForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    teacher_name: '',
    email: '',
    phone_number: ''
  });

  useEffect(() => {
    if (location.state?.lecturer) {
      setFormData(location.state.lecturer);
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
        headers: { Authorization: `Bearer ${auth.access}` }
      };
      if (location.state?.lecturer?.id) {
        await axios.put(`/api/principals/${location.state.lecturer.id}/`, formData, config);
      } else {
        await axios.post('/api/principals/', formData, config);
      }
      setFormData({ lecturer_name: '', email: '', phone_number: '' });
      navigate('/teacherlist');
    } catch (error) {
      console.error('Error saving lecturer:', error);
    }
  };

  return (
    <Container className="container">
      <Button
        variant="outlined"
        onClick={() => navigate(-1)}
        style={{ marginBottom: '20px' }}
      >
        Back
      </Button>

      <h1>{location.state?.principal ? 'Edit Lecturer' : 'Add Lecturer'}</h1>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item>
            <TextField
              size="small"
              className="small-input"
              label="Teacher Name"
              variant="standard"
              name="teacher_name"
              value={formData.teacher_name}
              onChange={handleInputChange}
              required
            />
          </Grid>

          <Grid item>
            <TextField
              size="small"
              className="small-input"
              label="Email"
              variant="standard"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </Grid>

          <Grid item>
            <TextField
              size="small"
              className="small-input"
              label="Phone Number"
              variant="standard"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleInputChange}
              required
            />
          </Grid>

          <Grid item>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              className="small-input"
            >
              {location.state?.lecturer ? 'Update' : 'Submit'}
            </Button>
          </Grid>

          <Grid item>
            <Button
              variant="outlined"
              className="small-input"
              onClick={() => navigate('/teacherlist')}
            >
              Cancel
            </Button>
          </Grid>
        </Grid>
      </form>
    </Container>
  );
};

export default TeacherForm;