// Import other needed dependencies at the top
import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { styled } from '@mui/material/styles';
import NavigationDrawer from './NavigationDrawer';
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

const FeeStructureApproval = () => {
  const { auth } = useContext(AuthContext);
  const [feestructures, setFeestructures] = useState([]);
  const [filteredFeestructures, setFilteredFeestructures] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
    const [role, setRole] = useState('');
    const [drawerOpen, setDrawerOpen] = useState(false);
  
    const toggleDrawer = (open) => () => {
      setDrawerOpen(open);
    };
  
    const renderNavbar = () => {
      if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      return null;
    };
  
    const handleNavbarClick = () => {
      setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
    };

  useEffect(() => {
    setRole(auth.role)
    fetchFeeStructures();
  }, []);

  const fetchFeeStructures = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/college/api/get_fee_data/', {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      setFeestructures(response.data);
      setFilteredFeestructures(response.data);
    } catch (error) {
      console.error('Error fetching fee structures:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = feestructures.filter(
      (item) =>
        item.seat_type.toLowerCase().includes(query) ||
        item.payment_method.toLowerCase().includes(query)
    );
    setFilteredFeestructures(filtered);
  };

  const handleEdit = (feestructure) => {
    navigate('/feestructureform', { state: { feestructure } });
  };

  // const handleApprove = async (id) => {
  //   try {
  //     await axios.post(`http://127.0.0.1:8000/college/api/approve_structure_principal/${id}/`, {}, {
  //       headers: { Authorization: `Bearer ${auth.access}` }
  //     });
  //     fetchFeeStructures();
  //   } catch (error) {
  //     console.error('Error approving fee structure:', error);
  //   }
  // };

  // const handleReject = async (id) => {
  //   try {
  //     await axios.post(`http://127.0.0.1:8000/college/api/reject_fee_structure/${id}/`, {}, {
  //       headers: { Authorization: `Bearer ${auth.access}` }
  //     });
  //     fetchFeeStructures();
  //   } catch (error) {
  //     console.error('Error rejecting fee structure:', error);
  //   }
  // };

  const handleApprove = async (id) => {
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/college/api/approve_structure_principal/${id}/`,
        {},
        { headers: { Authorization: `Bearer ${auth.access}` } }
      );
  
      if (res.status === 200) {
        setFeestructures((prev) =>
          prev.map((item) =>
            item.instance_id === id ? { ...item, actionStatus: 'approved' } : item
          )
        );
        setFilteredFeestructures((prev) =>
          prev.map((item) =>
            item.instance_id === id ? { ...item, actionStatus: 'approved' } : item
          )
        );
      }
    } catch (error) {
      console.error('Error approving fee structure:', error);
    }
  };
  
  const handleReject = async (id) => {
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/college/api/reject_fee_structure/${id}/`,
        {},
        { headers: { Authorization: `Bearer ${auth.access}` } }
      );
  
      if (res.status === 200) {
        setFeestructures((prev) =>
          prev.map((item) =>
            item.instance_id === id ? { ...item, actionStatus: 'rejected' } : item
          )
        );
        setFilteredFeestructures((prev) =>
          prev.map((item) =>
            item.instance_id === id ? { ...item, actionStatus: 'rejected' } : item
          )
        );
      }
    } catch (error) {
      console.error('Error rejecting fee structure:', error);
    }
  };
  

  const columns = [
    { field: 'admission_type', headerName: 'Admission Type', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', },
    { field: 'academic_year', headerName: 'Payment Method', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', },
    { field: 'total_fee_amount', headerName: 'Fee Amount', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', type: 'number' },
    { field: 'course', headerName: 'Course', flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell',
      renderCell: (params) => params.row.course_name
    },
    // {
    //   field: 'actions',
    //   headerName: 'Actions',
    //   width: 280,
    //   renderCell: (params) => (
    //     <>
    //       <Button
    //         variant="contained"
    //         color="success"
    //         size="small"
    //         onClick={() => handleApprove(params.row.instance_id)}
    //         style={{ marginRight: 8 }}
    //       >
    //         {console.dir("instance = "+ params.row.instance_id)}
    //         {console.dir("handleApprove = ", params.row)}
    //         Approve
    //       </Button>
    //       <Button
    //         variant="contained"
    //         color="error"
    //         size="small"
    //         onClick={() => handleReject(params.row.instance_id)}
    //       >
    //         Reject
    //       </Button>
    //     </>
    //   ),
    // },

    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => {
        if (params.row.actionStatus === 'approved') {
          return <span style={{ color: 'green', fontWeight: 'bold' }}>Approved</span>;
        }
        if (params.row.actionStatus === 'rejected') {
          return <span style={{ color: 'red', fontWeight: 'bold' }}>Rejected</span>;
        }
        return (
          <>
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={() => handleApprove(params.row.instance_id)}
              style={{ marginRight: 8 }}
            >
              Approve
            </Button>
            <Button
              variant="contained"
              color="error"
              size="small"
              onClick={() => handleReject(params.row.instance_id)}
            >
              Reject
            </Button>
          </>
        );
      },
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
        <h2 className="text-2xl font-bold mb-4">Fee Structures List</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/feestructureform')}
          >
            Add Fee Structure
          </Button>
          <SearchBar>
            <StyledInputBase
              placeholder="Search by seat type or payment method..."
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
              rows={filteredFeestructures}
              columns={columns}
              pageSize={10}
              rowsPerPageOptions={[10, 20, 50, 100]}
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

export default FeeStructureApproval;
