import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { styled } from '@mui/material/styles';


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

const PrincipalList = () => {
  const { auth } = useContext(AuthContext);
  const [principals, setPrincipals] = useState([]);
  const [filteredPrinciples, setFilteredPrinciples] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch all principals on mount
  useEffect(() => {
    fetchPrincipals();
  }, []);

  const fetchPrincipals = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/get_principal_data/', {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      setPrincipals(response.data);
      setFilteredPrinciples(response.data);
    } catch (error) {
      console.error('Error fetching principals:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = principals.filter(
      (item) =>
        item.principal_name.toLowerCase().includes(query) ||
        item.phone_number.toLowerCase().includes(query)
    );
    setFilteredPrinciples(filtered);
  };


  const handleEdit = (principal) => {
    navigate('/principleform', { state: { principal } });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/principals/${id}/`, {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      fetchPrincipals();
    } catch (error) {
      console.error('Error deleting principal:', error);
    }
  };

  const columns = [
    { field: 'principal_name', headerName: 'Name', width: 200 },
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
      <Paper elevation={3} className="p-6">
           <h2 className="text-2xl font-bold mb-4">Principals List</h2>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/principleform')}
          >
            Add Principal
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
              rows={principals}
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

export default PrincipalList;