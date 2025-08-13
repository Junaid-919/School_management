import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, IconButton, Tooltip } from '@mui/material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { render } from '@testing-library/react';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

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

const LeaveApproval = () => {
  const [leaves, setLeaves] = useState([]);
  const [filteredLeaves, setFilteredLeaves] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const { auth } = useContext(AuthContext);
  const BASE_URL = 'http://127.0.0.1:8000';
    const [role, setRole] = useState('');
    const [drawerOpen, setDrawerOpen] = useState(false);

  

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

  useEffect(() => {
    setRole(auth.role)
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
      await axios.post(`${BASE_URL}/college/api/approve_leave_principal/${leaveId}/`, {}, {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      fetchLeaves();
    } catch (error) {
      console.error('Error approving leave:', error);
    }
  };

  const handleReject = async (leaveId) => {
    try {
      await axios.post(`${BASE_URL}/college/api/reject_leave/${leaveId}/`, {}, {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      fetchLeaves();
    } catch (error) {
      console.error('Error rejecting leave:', error);
    }
  };

  const columns = [
    { field: 'user', headerName: 'User', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell',
      valueGetter: (params) => params.username || 'N/A'
     },
    { field: 'reason_for_leave', headerName: 'Reason for Leave', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell' },
    { field: 'date_of_leave', headerName: 'Date of Leave', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell' },
    { field: 'return_date', headerName: 'Return Date', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell' },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell',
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
            onClick={() => handleReject(params.row.id)}
          >
            Reject
          </Button>
        </>
      ),
    },
  ];

  return (
    <Box className="p-6 max-w-4xl mx-auto">
            <Box>
              <Tooltip title="Open Navigation" arrow>
                <IconButton
                  color="primary"
                  onClick={handleNavbarClick}
                >
                  <HomeIcon sx={{ fontSize: 32 }} />
                </IconButton>
              </Tooltip>
            </Box>
            {renderNavbar()}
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
              getRowClassName={(params) => (params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row')}
              sx={{
                '& .data-grid-header': {
                  backgroundColor: '#FF6E00',
                  fontSize: '0.875rem',
                  fontWeight: 'bold',
                },
                '& .odd-row': {
                  backgroundColor: '#FDAE44',
                  '&:hover': {
                    backgroundColor: '#FDAE44 !important',
                  },
                },
                '& .even-row': {
                  backgroundColor: '#FAB972',
                  '&:hover': {
                    backgroundColor: '#FAB972 !important',
                  },
                },
                '& .MuiDataGrid-row': {
                  minHeight: '36px !important',
                  maxHeight: '36px !important',
                },
                '& .MuiDataGrid-virtualScroller': {
                  scrollbarWidth: 'thin',
                  overflowX: 'hidden',
                  '&::-webkit-scrollbar': {
                    width: '6px',
                    height: '6px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#888',
                    borderRadius: '3px',
                  },
                  '&::-webkit-scrollbar-track': {
                    backgroundColor: '#f1f1f1',
                  },
                },
                '& .MuiDataGrid-virtualScrollerContent': {
                  backgroundColor: '#fff',
                },
                height: 400,
                overflowX: 'hidden',
                boxSizing: 'border-box',
                width: '100%',
              }}
            />
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default LeaveApproval;
