import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import { ItemsPerPageContext } from './utils/ItemsPerPageContext';
import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContext';
import PrincipalForm from './components/PrincipalForm';
import PrincipalList from './components/PrincipalList';
import JLForm from './components/JLForm';
import JLList from './components/JLList';
import SLList from './components/SLList';
import SLForm from './components/SLForm';
import TeacherForm from './components/TeacherForm';
import TeacherList from './components/TeacherList';
import AdministrationForm from './components/AdministrationForm';
import AdministrationList from './components/AdministrationList';
import FeeStructureForm from './components/FeeStructureForm';
import FeeStructureList from './components/FeeStructureList';
import CourseForm from './components/CourseForm';
import CourseList from './components/CourseList';
import StudentList from './components/StudentList';
import StudentForm from './components/StudentForm';
import AnnouncementForm from './components/AnnouncementForm';
import AnnouncementList from './components/AnnouncementList';
import Principledashboard from './components/Principledashboard';
import AttendenceScreen from './components/Attendence Screen';
import MarksScreen from './components/MarksScreen';
import TeacherDashboard from './components/TeacherDashboard';
import SecondYearTeacherDashboard from './components/SecondYearTeacherDashboard';
import JLTeacherDashboard from './components/JLTeacherDashboard';
import UpcomingEventForm from './components/UpcomingEventForm';
import ActionRequiredForm from './components/ActionRequiredForm';
import ExamForm from './components/ExamForm';
import ExamList from './components/ExamList';
import TotalMarksList from './components/TotalMarksList';
import StudentReportCard from './components/StudentReportCard';
import AttendanceList from './components/AttendenceList';
import MarksList from './components/MarksList';
import LeaveApproval from './components/LeaveApproval';
import NavigationDrawer from './components/NavigationDrawer';
import RaiseLeaveForm from './components/RaiseLeaveForm';
import TeacherNavigationBar from './components/TeacherNavigationBar';
import FeePaymentsList from './components/Feepayments';
import UploadForm from './components/UploadForm';
import AdministrationDashboard from './components/AdministrationDashboard';
import AdminNavigationBar from './components/AdminNavigationBar';
import SLNavBar from './components/SLNavBar';
import SLDashboard from './components/SLDashboard';
import FeeStructureApproval from './components/FeeStructureApproval';
import CreateFeeStructure from './components/CreateFeeStructure';
import DisciplinaryRecords from './components/Disciplinary';
import TCScreen from './components/Tcscreen';
import CreateFeePayment from './components/CreateFeePayment';
import ActionRequiredList from './components/ActionRequiredList';
import TransferCertificateList from './components/TransferCertificateList';
import DisciplinaryRecordList from './components/DisciplinaryRecordList';







const App = () => {
  const [itemsPerPage,setItemsPerPage] = useState(5) ;
  return (
    <AuthProvider>
      <Router>
        <ItemsPerPageContext.Provider value={{itemsPerPage,setItemsPerPage}}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/principleform" element={<ProtectedRoute component={PrincipalForm } />} />
          <Route path="/principlelist" element={<ProtectedRoute component={PrincipalList } />} />
           <Route path="/jlform" element={<ProtectedRoute component={JLForm } />} />
            <Route path="/jllist" element={<ProtectedRoute component={JLList } />} />
            <Route path="/sllist" element={<ProtectedRoute component={SLList } />} />
            <Route path="/slform" element={<ProtectedRoute component={SLForm } />} />
            <Route path="/teacherform" element={<ProtectedRoute component={TeacherForm } />} />
            <Route path="/teacherlist" element={<ProtectedRoute component={TeacherList } />} />
            <Route path="/administrationform" element={<ProtectedRoute component={AdministrationForm } />} />
            <Route path="/administrationlist" element={<ProtectedRoute component={AdministrationList } />} />
            <Route path="/feestructureform" element={<ProtectedRoute component={FeeStructureForm} />} />
            <Route path="/feestructurelist" element={<ProtectedRoute component={FeeStructureList} />} />
            <Route path="/courseform" element={<ProtectedRoute component={CourseForm} />} />
            <Route path="/courselist" element={<ProtectedRoute component={CourseList} />} />
            <Route path="/studentlist" element={<ProtectedRoute component={StudentList} />} />
            <Route path="/studentform" element={<ProtectedRoute component={StudentForm} />} />
            <Route path="/announcementform" element={<ProtectedRoute component={AnnouncementForm} />} />
            <Route path="/announcementlist" element={<ProtectedRoute component={AnnouncementList} />} />
            <Route path="/principledash" element={<ProtectedRoute component={Principledashboard} />} />
            <Route path="/attendencescreen" element={<ProtectedRoute component={AttendenceScreen} />} />
            <Route path="/AttendanceList" element={<ProtectedRoute component={AttendanceList} />} />
            <Route path="/marksscreen" element={<ProtectedRoute component={MarksScreen} />} />
            <Route path="/MarksList" element={<ProtectedRoute component={MarksList} />} />
            <Route path="/teacherdash" element={<ProtectedRoute component={TeacherDashboard} />} />
            <Route path="/teacherdash2" element={<ProtectedRoute component={SecondYearTeacherDashboard} />} />
            <Route path="/jldash" element={<ProtectedRoute component={JLTeacherDashboard} />} />
            <Route path="/eventform" element={<ProtectedRoute component={UpcomingEventForm} />} />
            <Route path="/actionform" element={<ProtectedRoute component={ActionRequiredForm} />} />
            <Route path="/examform" element={<ProtectedRoute component={ExamForm} />} />
            <Route path="/examlist" element={<ProtectedRoute component={ExamList} />} />
            <Route path="/totalmarks" element={<ProtectedRoute component={TotalMarksList} />} />
            <Route path="/reportcard/:studentId" element={<ProtectedRoute component={StudentReportCard} />} />
            <Route path="/navi" element={<ProtectedRoute component={NavigationDrawer} />} />
            <Route path="/teachernavi" element={<ProtectedRoute component={TeacherNavigationBar} />} />
            <Route path="/riseleave" element={<ProtectedRoute component={RaiseLeaveForm} />} />
            <Route path="/approveleave" element={<ProtectedRoute component={LeaveApproval} />} />
            <Route path="/fee_details" element={<ProtectedRoute component={FeePaymentsList} />} />
            <Route path="/upload" element={<ProtectedRoute component={UploadForm} />} />
            <Route path="/administrationdashboard" element={<ProtectedRoute component={AdministrationDashboard} />} />
            <Route path="/adminnavi" element={<ProtectedRoute component={AdminNavigationBar} />} />
            <Route path="/slnavi" element={<ProtectedRoute component={SLNavBar} />} />
            <Route path="/sldashboard" element={<ProtectedRoute component={SLDashboard} />} />
            <Route path="/FeeStructureApproval" element={<ProtectedRoute component={FeeStructureApproval} />} />
            <Route path="/createfeestructure" element={<ProtectedRoute component={CreateFeeStructure} />} />
            <Route path="/discipline" element={<ProtectedRoute component={DisciplinaryRecords} />} />
            <Route path="/tcScreen" element={<ProtectedRoute component={TCScreen} />} />
            <Route path="/CreateFeePayment" element={<ProtectedRoute component={CreateFeePayment} />} />
            <Route path="/ActionRequiredList" element={<ProtectedRoute component={ActionRequiredList} />} />
            <Route path="/TransferCertificateList" element={<ProtectedRoute component={TransferCertificateList} />} />
            <Route path="/DisciplinaryRecordList" element={<ProtectedRoute component={DisciplinaryRecordList} />} />
        </Routes>
        </ItemsPerPageContext.Provider>
      </Router>
    </AuthProvider>
  );
};

// ProtectedRoute component
const ProtectedRoute = ({ component: Component }) => {
  const { auth } = React.useContext(AuthContext);

  return auth ? <Component /> : <Navigate to="/login" />;
};

export default App;
