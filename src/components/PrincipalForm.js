import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const PrincipalForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    principal_name: '',
    email: '',
    phone_number: ''
  });

  useEffect(() => {
    if (location.state?.principal) {
      setFormData(location.state.principal);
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
      if (location.state?.principal?.id) {
        await axios.put(`/api/principals/${location.state.principal.id}/`, formData, config);
      } else {
        await axios.post('/api/principals/', formData, config);
      }
      setFormData({ principal_name: '', email: '', phone_number: '' });
      navigate('/principlelist');
    } catch (error) {
      console.error('Error saving principal:', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', minHeight: '100vh', padding: 2 }}>
      <Container maxWidth="sm" className="container">
        <Button
          variant="outlined"
          onClick={() => navigate(-1)}
          style={{ marginBottom: '20px' }}
        >
          Back
        </Button>

        <h1>{location.state?.principal ? 'Edit Principal' : 'Add Principal'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Principal Name"
                    variant="standard"
                    name="principal_name"
                    value={formData.principal_name}
                    onChange={handleInputChange}
                    required
                    // sx={{
                    //   '& .MuiInputLabel-root': { color: 'white' },
                    //   '& .MuiInputLabel-root.Mui-focused': { color: 'white' },
                    // }}
                  />
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Email"
                    variant="standard"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    // sx={{
                    //   '& .MuiInputLabel-root': { color: 'white' },
                    //   '& .MuiInputLabel-root.Mui-focused': { color: 'white' },
                    // }}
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
                    // sx={{
                    //   '& .MuiInputLabel-root': { color: 'white' },
                    //   '& .MuiInputLabel-root.Mui-focused': { color: 'white' },
                    // }}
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
                        {location.state?.principal ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/principlelist')}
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

export default PrincipalForm;