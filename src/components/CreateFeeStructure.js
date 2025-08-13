// import React, { useState, useEffect, useContext } from 'react';
// import {
//   Box, Button, TextField, MenuItem, Typography, Grid, Divider, IconButton, Tooltip
// } from '@mui/material';
// import axios from 'axios';
// import AuthContext from '../context/AuthContext';
// import AdminNavigationBar from './AdminNavigationBar';
// import HomeIcon from '@mui/icons-material/Home';


// const admissionTypes = ['Regular', 'Lateral_Entry', 'Management_Quota'];

// const CreateFeeStructure = () => {
//   const [courses, setCourses] = useState([]);
//   const {auth} = useContext(AuthContext)
//   const [feeStructure, setFeeStructure] = useState({
//     name: '',
//     total_fee_amount: '',
//     admission_type: '',
//     academic_year: '',
//     course: '',
//     terms: []
//   });
//     const [role, setRole] = useState('');
//     const [drawerOpen, setDrawerOpen] = useState(false);

//       const toggleDrawer = (open) => () => {
//         setDrawerOpen(open);
//       };
    
//       const renderNavbar = () => {
//         if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//         return null;
//       };
    
//       const handleNavbarClick = () => {
//         setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
//       };

//   // Fetch course data from backend
//   useEffect(() => {
//     setRole(auth.role);
//     axios.get('http://127.0.0.1:8000/college/api/list_courses/', {
//         headers: {Authorization: `Bearer ${auth.access}`}
//     })
//       .then(res => { console.log("course = "+JSON.stringify(res.data))
//         return setCourses(res.data)})
//       .catch(err => console.error('Failed to fetch courses:', err));
//   }, []);

//   const handleStructureChange = (e) => {
//     const { name, value } = e.target;
//     setFeeStructure(prev => ({ ...prev, [name]: value }));
//   };

//   const addTerm = () => {
//     setFeeStructure(prev => ({
//       ...prev,
//       terms: [...prev.terms, { name: '', start_date: '', end_date: '', term_amount: '', components: [] }]
//     }));
//   };

//   const handleTermChange = (index, e) => {
//     const { name, value } = e.target;
//     const terms = [...feeStructure.terms];
//     terms[index][name] = value;
//     setFeeStructure({ ...feeStructure, terms });
//   };

//   const addComponent = (termIndex) => {
//     const terms = [...feeStructure.terms];
//     terms[termIndex].components.push({ name: '', term_amount: '' });
//     setFeeStructure({ ...feeStructure, terms });
//   };

//   const handleComponentChange = (termIndex, compIndex, e) => {
//     const { name, value } = e.target;
//     const terms = [...feeStructure.terms];
//     terms[termIndex].components[compIndex][name] = value;
//     setFeeStructure({ ...feeStructure, terms });
//   };

//   const handleSubmit = () => {
//     axios.post('http://127.0.0.1:8000/college/api/create_fee_structure/', feeStructure, {
//         headers: {Authorization: `Bearer ${auth.access}`}
//     })
//       .then(res => alert('Fee structure saved successfully!'))
//       .catch(err => alert('Error saving fee structure'));
//   };

//   return (
//     <Box p={4}>
//             <Box>
//               <Tooltip title="Open Navigation" arrow>
//                 <IconButton
//                   color="primary"
//                   onClick={handleNavbarClick}
//                 >
//                   <HomeIcon sx={{ fontSize: 32 }} />
//                 </IconButton>
//               </Tooltip>
//             </Box>
//             {renderNavbar()}
//       <Typography variant="h5" gutterBottom>Create Fee Structure</Typography>
//       <Grid container spacing={2}>
//         <Grid item xs={12} sm={6}>
//           <TextField fullWidth name="name" label="Structure Name" value={feeStructure.name} onChange={handleStructureChange} />
//         </Grid>
//         <Grid item xs={12} sm={6}>
//           <TextField fullWidth name="total_fee_amount" label="Total Amount" value={feeStructure.total_fee_amount} onChange={handleStructureChange} />
//         </Grid>
//         <Grid item xs={12} sm={6}>
//           <TextField
//             select fullWidth name="admission_type"
//             label="Admission Type" value={feeStructure.admission_type}
//             onChange={handleStructureChange}
//           >
//             {admissionTypes.map((type, i) => (
//               <MenuItem key={i} value={type}>{type}</MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//         <Grid item xs={12} sm={6}>
//           <TextField fullWidth name='academic_year' label='Academic Year' value={feeStructure.academic_year} onChange={handleStructureChange}/>
//         </Grid>
//         <Grid item xs={12} sm={6}>
//           <TextField
//             select fullWidth name="course"
//             label="Select Course" value={feeStructure.course}
//             onChange={handleStructureChange}
//           >
//             {courses.map(course => (
//               <MenuItem key={course.id} value={course.id}>{course.name}</MenuItem>
//             ))}
//           </TextField>
//         </Grid>
//       </Grid>

//       <Divider sx={{ my: 4 }} />
//       <Typography variant="h6">Fee Terms</Typography>

//       {feeStructure.terms.map((term, termIndex) => (
//         <Box key={termIndex} border={1} borderRadius={2} p={2} my={2}>
//           <Grid container spacing={2}>
//             <Grid item xs={12} sm={4}>
//               <TextField fullWidth label="Term Name" name="name" value={term.name}
//                 onChange={(e) => handleTermChange(termIndex, e)} />
//             </Grid>
//             <Grid item xs={12} sm={4}>
//               <TextField fullWidth type="date" label="Start Date" name="start_date" InputLabelProps={{ shrink: true }}
//                 value={term.start_date} onChange={(e) => handleTermChange(termIndex, e)} />
//             </Grid>
//             <Grid item xs={12} sm={4}>
//               <TextField fullWidth type="date" label="End Date" name="end_date" InputLabelProps={{ shrink: true }}
//                 value={term.end_date} onChange={(e) => handleTermChange(termIndex, e)} />
//             </Grid>
//             <Grid item xs={12} sm={4}>
//               <TextField value={term.term_amount} onChange={(e) => handleTermChange(termIndex, e)}/>
//             </Grid>
//           </Grid>

//           <Box mt={2}>
//             <Typography variant="subtitle1">Fee Components</Typography>
//             {term.components.map((component, compIndex) => (
//               <Grid container spacing={2} key={compIndex} mt={1}>
//                 <Grid item xs={12} sm={6}>
//                   <TextField fullWidth label="Component Name" name="name" value={component.name}
//                     onChange={(e) => handleComponentChange(termIndex, compIndex, e)} />
//                 </Grid>
//                 <Grid item xs={12} sm={6}>
//                   <TextField fullWidth label="Amount" name="amount" value={component.amount}
//                     onChange={(e) => handleComponentChange(termIndex, compIndex, e)} />
//                 </Grid>
//               </Grid>
//             ))}
//             <Button onClick={() => addComponent(termIndex)} variant="outlined" sx={{ mt: 2 }}>+ Add Component</Button>
//           </Box>
//         </Box>
//       ))}

//       <Button onClick={addTerm} variant="contained" sx={{ mt: 2 }}>+ Add Term</Button>

//       <Divider sx={{ my: 4 }} />
//       <Button onClick={handleSubmit} variant="contained" color="primary">Save Fee Structure</Button>
//     </Box>
//   );
// };

// export default CreateFeeStructure;


import React, { useState, useEffect, useContext } from 'react';
import {
  Box, Button, TextField, MenuItem, Typography, Grid, Divider, IconButton, Tooltip
} from '@mui/material';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const admissionTypes = ['Regular', 'Lateral_Entry', 'Management_Quota'];

const CreateFeeStructure = () => {
  const [courses, setCourses] = useState([]);
  const { auth } = useContext(AuthContext);
  const [feeStructure, setFeeStructure] = useState({
    name: '',
    total_fee_amount: '',
    admission_type: '',
    academic_year: '',
    course: '',
    terms: []
  });
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen);
  };

  // Fetch course data from backend
  useEffect(() => {
    setRole(auth.role);
    axios.get('http://127.0.0.1:8000/college/api/list_courses/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => {
        console.log("course = " + JSON.stringify(res.data));
        return setCourses(res.data);
      })
      .catch(err => console.error('Failed to fetch courses:', err));
  }, []);

  const handleStructureChange = (e) => {
    const { name, value } = e.target;
    setFeeStructure(prev => ({ ...prev, [name]: value }));
  };

  const addTerm = () => {
    setFeeStructure(prev => ({
      ...prev,
      terms: [...prev.terms, { name: '', start_date: '', end_date: '', term_amount: '', components: [] }]
    }));
  };

  const handleTermChange = (index, e) => {
    const { name, value } = e.target;
    const terms = [...feeStructure.terms];
    terms[index][name] = value;
    setFeeStructure({ ...feeStructure, terms });
  };

  const addComponent = (termIndex) => {
    const terms = [...feeStructure.terms];
    terms[termIndex].components.push({ name: '', term_amount: '' });
    setFeeStructure({ ...feeStructure, terms });
  };

  const handleComponentChange = (termIndex, compIndex, e) => {
    const { name, value } = e.target;
    const terms = [...feeStructure.terms];
    terms[termIndex].components[compIndex][name] = value;
    setFeeStructure({ ...feeStructure, terms });
  };

  const handleSubmit = () => {
    axios.post('http://127.0.0.1:8000/college/api/create_fee_structure/', feeStructure, {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => alert('Fee structure saved successfully!'))
      .catch(err => alert('Error saving fee structure'));
  };

  return (
    <Box p={4}>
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
      <Typography variant="h5" gutterBottom>Create Fee Structure</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth name="name" label="Structure Name" value={feeStructure.name} onChange={handleStructureChange} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth name="total_fee_amount" label="Total Amount" value={feeStructure.total_fee_amount} onChange={handleStructureChange} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            select fullWidth name="admission_type"
            label="Admission Type" value={feeStructure.admission_type}
            onChange={handleStructureChange}
          >
            {admissionTypes.map((type, i) => (
              <MenuItem key={i} value={type}>{type}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth name='academic_year' label='Academic Year' value={feeStructure.academic_year} onChange={handleStructureChange}/>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            select fullWidth name="course"
            label="Select Course" value={feeStructure.course}
            onChange={handleStructureChange}
          >
            {courses.map(course => (
              <MenuItem key={course.id} value={course.id}>{course.name}</MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />
      <Typography variant="h6">Fee Terms</Typography>

      {feeStructure.terms.map((term, termIndex) => (
        <Box key={termIndex} border={1} borderRadius={2} p={2} my={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth label="Term Name" name="name" value={term.name}
                onChange={(e) => handleTermChange(termIndex, e)} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth type="date" label="Start Date" name="start_date" InputLabelProps={{ shrink: true }}
                value={term.start_date} onChange={(e) => handleTermChange(termIndex, e)} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth type="date" label="End Date" name="end_date" InputLabelProps={{ shrink: true }}
                value={term.end_date} onChange={(e) => handleTermChange(termIndex, e)} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Term Amount"
                name="term_amount"
                value={term.term_amount}
                onChange={(e) => handleTermChange(termIndex, e)}
              />
            </Grid>
          </Grid>

          <Box mt={2}>
            <Typography variant="subtitle1">Fee Components</Typography>
            {term.components.map((component, compIndex) => (
              <Grid container spacing={2} key={compIndex} mt={1}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Component Name" name="name" value={component.name}
                    onChange={(e) => handleComponentChange(termIndex, compIndex, e)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Amount" name="amount" value={component.amount}
                    onChange={(e) => handleComponentChange(termIndex, compIndex, e)} />
                </Grid>
              </Grid>
            ))}
            <Button onClick={() => addComponent(termIndex)} variant="outlined" sx={{ mt: 2 }}>+ Add Component</Button>
          </Box>
        </Box>
      ))}

      <Button onClick={addTerm} variant="contained" sx={{ mt: 2 }}>+ Add Term</Button>

      <Divider sx={{ my: 4 }} />
      <Button onClick={handleSubmit} variant="contained" color="primary">Save Fee Structure</Button>
    </Box>
  );
};

export default CreateFeeStructure;