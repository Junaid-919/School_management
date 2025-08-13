import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { styled } from '@mui/material/styles';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';
import { Delete, Edit } from '@mui/icons-material';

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

const CourseList = () => {
  const { auth } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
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
      if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      return null;
    };
  
    const handleNavbarClick = () => {
      setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
    };

  // Fetch all courses on mount
  useEffect(() => {
    setRole(auth.role)
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/college/api/list_courses/', {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      setCourses(response.data);
      setFilteredCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = courses.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.fee_structure.seat_type.toLowerCase().includes(query) ||
        item.fee_structure.payment_method.toLowerCase().includes(query)
    );
    setFilteredCourses(filtered);
  };

  const handleEdit = (course) => {
    navigate('/courseform', { state: { course } });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/courses/${id}/`, {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  const columns = [
    { field: 'name', headerName: 'Course Name', width: 200, flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
    { field: 'code', headerName: 'Course Code', width: 120, flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
    { field: 'duration_years', headerName: 'Duration (Years)', width: 120, type: 'number', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200, flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
      renderCell: (params) => (
        <>
          <IconButton
            variant="outlined"
            color="primary"
            onClick={() => handleEdit(params.row)}
            className="mr-2"
          >
            <Edit />
          </IconButton>
          <IconButton
            variant="outlined"
            color="error"
            onClick={() => handleDelete(params.row.id)}
          >
            <Delete />
          </IconButton>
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
        <h2 className="text-2xl font-bold mb-4">Courses List</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/courseform')}
          >
            Add Course
          </Button>
          <SearchBar>
            <StyledInputBase
              placeholder="Search by course name or fee structure..."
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
              rows={filteredCourses}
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

export default CourseList;