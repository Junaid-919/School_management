import React, { useState, useEffect, useContext } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Paper, CircularProgress, Box, InputBase, Modal, 
  IconButton, Tooltip } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { styled } from '@mui/material/styles';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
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

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: '8px',
  maxWidth: '90%',
  maxHeight: '90%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const navigate = useNavigate();
  const BASE_URL = 'http://127.0.0.1:8000';
  const {auth} = useContext(AuthContext)
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };


  useEffect(() => {
    setRole(auth.role)
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/college/api/get_student_data/`, {
        headers: { Authorization: `Bearer ${auth.access}` }
      });
      const validStudents = response.data
        .map((student) => ({
          ...student,
          course: student.course && typeof student.course === 'object' ? student.course : { name: 'N/A' },
          section: student.section && typeof student.section === 'object' ? student.section : { name: 'N/A' },
          grade: student.grade && typeof student.grade === 'object' ? student.grade : { name: 'N/A' },
          photo: student.photo_url || student.photo ? `${BASE_URL}${student.photo_url || student.photo}` : null,
        }))
        .filter((student) => student && (student.id || student.enrollment_number));
      setStudents(validStudents);
      setFilteredStudents(validStudents);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = students.filter(
      (item) =>
        item &&
        (item.enrollment_number?.toLowerCase()?.includes(query) ||
          item.student_name?.toLowerCase()?.includes(query) ||
          (item.occupation && item.occupation.toLowerCase().includes(query)) ||
          item.course?.name?.toLowerCase()?.includes(query) ||
          item.section?.name?.toLowerCase()?.includes(query) ||
          item.grade?.name?.toLowerCase()?.includes(query))
    );
    setFilteredStudents(filtered);
  };

  const handleEdit = (student) => {
    navigate('/studentform', { state: { student } });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/college/api/students/${id}/`);
      fetchStudents();
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  };

  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedImage(null);
  };

  const handleViewReportCard = (studentId) => {
    navigate(`/reportcard/${studentId}`);
  };

  const columns = [
  { field: 'enrollment_number', headerName: 'Enrollment Number', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'student_name', headerName: 'Student Name', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'gender', headerName: 'Gender', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'joining_date', headerName: 'Joining Date', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'passout_date', headerName: 'Passout Date', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'gardian_name', headerName: 'Guardian Name', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'occupation', headerName: 'Occupation', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'phone_number', headerName: 'Phone Number',flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'address', headerName: 'Address', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'fee_paid', headerName: 'Fee Paid', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  { field: 'fee_due', headerName: 'Fee Due', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell', },
  {
    field: 'course',
    headerName: 'Course',
    flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
    valueGetter: (params) => params.name || 'N/A',
  },
  {
    field: 'section',
    headerName: 'Section',
    flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
    valueGetter: (params) => params.name || 'N/A',
  },
  {
    field: 'grade',
    headerName: 'Grade',
    flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
    valueGetter: (params) => params.name || 'N/A',
  },
  {
    field: 'photo',
    headerName: 'Photo',
    flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
    renderCell: (params) => (
      params.row?.photo ? (
        <img
          src={params.row.photo}
          alt="Student"
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '1px solid #ccc',
            cursor: 'pointer',
          }}
          onClick={() => handleImageClick(params.row.photo)}
          onError={() => console.error('Failed to load image:', params.row.photo)}
        />
      ) : (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: '#f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            color: '#666',
            border: '1px solid #ccc',
          }}
        >
          No Photo
        </Box>
      )
    ),
  },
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
          sx={{ marginRight: 1 }}
        >
          <Edit/>
        </IconButton>
        <IconButton
          variant="outlined"
          color="error"
          onClick={() => handleDelete(params.row?.id || params.row?.enrollment_number)}
        >
          <Delete/>
        </IconButton>
      </>
    ),
  },
  {
    field: 'report_card',
    headerName: 'Report Card',
    flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell',
    renderCell: (params) => (
      <Button
        variant="outlined"
        color="success"
        onClick={() => handleViewReportCard(params.row?.id || params.row?.enrollment_number)}
      >
        View Report
      </Button>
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
        <h2 className="text-2xl font-bold mb-4">Students List</h2>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, flexWrap: 'nowrap' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/studentform')}
          >
            Add Student
          </Button>
          <SearchBar>
            <StyledInputBase
              placeholder="Search by enrollment, name, course, section, grade..."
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
              rows={filteredStudents}
              columns={columns}
              pageSize={5}
              rowsPerPageOptions={[5, 10, 20]}
              checkboxSelection={false}
              disableSelectionOnClick
              getRowId={(row) => row.id || row.enrollment_number}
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
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="image-modal-title"
        aria-describedby="image-modal-description"
      >
        <Box sx={modalStyle}>
          <IconButton
            sx={{ position: 'absolute', top: 8, right: 8 }}
            onClick={handleCloseModal}
          >
            <CloseIcon />
          </IconButton>
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Full-size student"
              style={{
                maxWidth: '100%',
                maxHeight: '80vh',
                objectFit: 'contain',
                borderRadius: '8px',
              }}
              onError={() => console.error('Failed to load full-size image:', selectedImage)}
            />
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default StudentList;