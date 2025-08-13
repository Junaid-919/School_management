import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase } from '@mui/material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { render } from '@testing-library/react';

const SearchBar = styled('div')(() => ({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#fff',
  padding: '5px 10px',
  borderRadius: '5px',
  border: '1px solid #ccc',
  width: '300px',
  height: '36px',
}));

const StyledInputBase = styled(InputBase)(() => ({
  marginLeft: '10px',
  width: '100%',
}));

const SLApprovalLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [filteredLeaves, setFilteredLeaves] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const { auth } = useContext(AuthContext);
  const BASE_URL = 'http://127.0.0.1:8000';

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/college/api/get_leave_data/`, {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      const data = response.data.map((leave) => ({
        ...leave,
        user_display: leave.user?.username || 'N/A',
      }));
      setLeaves(data);
      setFilteredLeaves(data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = leaves.filter(
      (item) =>
        item.user_display.toLowerCase().includes(query) ||
        item.reason_for_leave.toLowerCase().includes(query)
    );
    setFilteredLeaves(filtered);
  };

  const handleApprove = async (leaveId) => {
    try {
      await axios.post(`${BASE_URL}/college/api/approve_leave_to_by_sl/${leaveId}/`, {}, {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      fetchLeaves();
    } catch (error) {
      console.error('Error approving leave:', error);
    }
  };

  const handleFarward = async (leaveId) => {
    try {
      await axios.post(`${BASE_URL}/college/api/farward_leave_to_principal/${leaveId}/`, {}, {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      fetchLeaves();
    } catch (error) {
      console.error('Error rejecting leave:', error);
    }
  };

  const columns = [
    { field: 'user', headerName: 'User', width: 150,
      valueGetter: (params) => params.username || 'N/A'
     },
    { field: 'reason_for_leave', headerName: 'Reason for Leave', width: 250 },
    { field: 'date_of_leave', headerName: 'Date of Leave', width: 150 },
    { field: 'return_date', headerName: 'Return Date', width: 150 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 250,
      renderCell: (params) => ( 
        <>
          <Button
            variant="outlined"
            color="success"
            onClick={() => handleApprove(params.row.id)}
            sx={{ marginRight: 1 }}
          >
            {console.log("instance = "+ params.row.instance_id)}
            Approve
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => handleFarward(params.row.id)}
          >
            farward to principal
          </Button>
        </>
      ),
    },
  ];

  return (
    <Box className="p-6 max-w-4xl mx-auto">
      <Paper elevation={3} className="p-6">
        <h2 className="text-2xl font-bold mb-4">Leave Requests</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <SearchBar>
            <StyledInputBase
              placeholder="Search by user or reason..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </SearchBar>
        </Box>
        {loading ? (
          <CircularProgress />
        ) : (
          <Box sx={{ height: 400, width: '100%' }}>
            <DataGrid
              rows={filteredLeaves}
              columns={columns}
              pageSize={5}
              rowsPerPageOptions={[5, 10, 20]}
              checkboxSelection={false}
              disableSelectionOnClick
              getRowId={(row) => row.id}
            />
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default SLApprovalLeave;
