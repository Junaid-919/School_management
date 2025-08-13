import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { Delete, Edit } from '@mui/icons-material';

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

const TeacherList = () => {
  const { auth } = useContext(AuthContext);
  const [lecturer, setLecturer] = useState([]);
  const [filteredLecturer, setFilteredLecturer] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
      setFilteredLecturer(response.data);
      alert("response = "+ JSON.stringify(response.data)) // Initialize filtered list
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
    navigate('/teacherform', { state: { principal } });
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
    { field: 'username', headerName: 'Name', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
    { field: 'email', headerName: 'Email', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', 
      valueGetter: (params) => {console.dir("params = ", params)
        return params
      },
    },
    { field: 'phone_number', headerName: 'Phone Number', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
      renderCell: (params) => (
        <>
          <IconButton
            variant="outlined"
            color="primary"
            onClick={() => handleEdit(params.row)}
            className="mr-2"
          >
            <Edit/>
          </IconButton>
          <IconButton
            variant="outlined"
            color="error"
            onClick={() => handleDelete(params.row.id)}
          >
            <Delete/>
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Box className="p-6 max-w-4xl mx-auto">
      <Paper elevation={3} className="p-6">
        <h2 className="text-2xl font-bold mb-4">Lecturers List</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>

            <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/teacherform')}
            sx={{ height: '36px', whiteSpace: 'nowrap' }}
          >
            Add Teacher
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

export default TeacherList;