import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { styled } from '@mui/material/styles';
import { Delete, Edit } from '@mui/icons-material';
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

const ExamList = () => {
  const { auth } = useContext(AuthContext);
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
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

  useEffect(() => {
    setRole(auth.role)
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://127.0.0.1:8000/college/api/get_exam_data/', {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      setExams(response.data);
      setFilteredExams(response.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = exams.filter(
      (item) =>
        item.exam_number.toLowerCase().includes(query) ||
        item.exam_type.toLowerCase().includes(query)
    );
    setFilteredExams(filtered);
  };

  const handleEdit = (exam) => {
    navigate('/examform', { state: { exam } });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/exams/${id}/`, {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      fetchExams();
    } catch (error) {
      console.error('Error deleting exam:', error);
    }
  };

  const columns = [
    { field: 'exam_number', headerName: 'Exam Number', width: 150, flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', },
    { field: 'exam_type', headerName: 'Exam Type', width: 150, flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', }, 
    { field: 'exam_date', headerName: 'Exam Date', width: 150, flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', },
    { field: 'subject', headerName: 'Subject', width: 150, flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', valueGetter: (params) => params.subject_name || '' },
    { field: 'exam_incharge', headerName: 'Incharge', width: 150, flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', valueGetter: (params) => params.name || '' },
    { field: 'exam_invigilator', headerName: 'Invigilator', width: 150, flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell', valueGetter: (params) => params.name || '' },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      flex: 1, 
      headerClassName: 'data-grid-header', 
      cellClassName: 'data-grid-cell',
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
        <h2 className="text-2xl font-bold mb-4">Exams List</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/examform')}
          >
            Add Exam
          </Button>
          <SearchBar>
            <StyledInputBase
              placeholder="Search by exam number or type..."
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
              rows={filteredExams}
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

export default ExamList;