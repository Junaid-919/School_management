import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, IconButton, Tooltip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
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
  height: '36px', // Fixed height to match button
}));

const StyledInputBase = styled(InputBase)(() => ({
  marginLeft: '10px',
  width: '100%',
}));

const AdministrationList = () => {
  const { auth } = useContext(AuthContext);
  const [lecturer, setLecturer] = useState([]);
  const [filteredLecturer, setFilteredLecturer] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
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

  // Fetch all lecturers on mount
  useEffect(() => {
    fetchPrincipals();
  }, []);

  const fetchPrincipals = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/college/api/get_all_custom_users/', {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      setLecturer(response.data);
      setFilteredLecturer(response.data); // Initialize filtered list
    } catch (error) {
      console.error('Error fetching principals:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input and filter lecturers
  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = lecturer.filter(
      (item) =>
        item.lecturer_name.toLowerCase().includes(query) ||
        item.phone_number.toLowerCase().includes(query)
    );
    setFilteredLecturer(filtered);
  };

  const handleEdit = (principal) => {
    navigate('/administrationform', { state: { principal } });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/principals/${id}/`, {
        headers: { Authorization: `Bearer ${auth.access}` },
      });
      fetchPrincipals();
    } catch (error) {
      console.error('Error deleting principal:', error);
    }
  };

  const columns = [
    { field: 'username', headerName: 'Name', width: 200 },
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'phone_number', headerName: 'Phone Number', width: 200 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <>
          <Button
            variant="outlined"
            color="primary"
            onClick={() => handleEdit(params.row)}
            className="mr-2"
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => handleDelete(params.row.id)}
          >
            Delete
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
                  sx={{ left: -50, top: 13 }}
                >
                  <HomeIcon sx={{ fontSize: 32 }} />
                </IconButton>
              </Tooltip>
            </Box>
            {renderNavbar()}
      <Paper elevation={3} className="p-6">
        <h2 className="text-2xl font-bold mb-4">Lecturers List</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>

            <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/administrationform')}
            sx={{ height: '36px', whiteSpace: 'nowrap' }}
          >
            Add Administration
          </Button>
          <SearchBar>
            <StyledInputBase
              placeholder="Search by name or phone..."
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
              rows={filteredLecturer}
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

export default AdministrationList;