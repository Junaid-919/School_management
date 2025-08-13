import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box, MenuItem, Select, InputLabel, FormControl } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const FeeStructureForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    seat_type: '',
    payment_method: '',
    fee_amount: '',
    fee_paid: '',
    fee_due: ''
  });

  const PAYMENT_CHOICES = [
    { value: 'Monthly', label: 'Monthly' },
    { value: 'Quarterly', label: 'Quarterly' },
    { value: 'Annually', label: 'Annually' }
  ];

  const SEAT_CHOICES = [
    { value: 'Free_seat', label: 'Free Seat' },
    { value: 'Management_quota', label: 'Management Quota' },
    { value: 'Government_funded', label: 'Government Funded' }
  ];

  useEffect(() => {
    if (location.state?.feestructure) {
      setFormData(location.state.feestructure);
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
      if (location.state?.feestructure?.id) {
        await axios.put(`/api/feestructures/${location.state.feestructure.id}/`, formData, config);
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/create_fee_data/', formData, config);
      }
      setFormData({
        seat_type: '',
        payment_method: '',
        fee_amount: '',
        fee_paid: '',
        fee_due: ''
      });
      navigate('/feestructurelist');
    } catch (error) {
      console.error('Error saving fee structure:', error);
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

        <h1>{location.state?.feestructure ? 'Edit Fee Structure' : 'Add Fee Structure'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Grid container direction="column" spacing={3}>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Seat Type</InputLabel>
                    <Select
                      name="seat_type"
                      value={formData.seat_type}
                      onChange={handleInputChange}
                    >
                      {SEAT_CHOICES.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <FormControl fullWidth variant="standard" required>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      name="payment_method"
                      value={formData.payment_method}
                      onChange={handleInputChange}
                    >
                      {PAYMENT_CHOICES.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <TextField
                    fullWidth
                    size="small"
                    label="Fee Amount"
                    variant="standard"
                    name="fee_amount"
                    type="number"
                    value={formData.fee_amount}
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
                  <Grid container spacing={2}>
                    <Grid item>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                      >
                        {location.state?.feestructure ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/feestructurelist')}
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

export default FeeStructureForm;