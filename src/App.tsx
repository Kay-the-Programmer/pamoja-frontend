import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import Login from './pages/Login';
import LoginVerify from './pages/LoginVerify';
import Groups from './pages/Groups';
import GroupNew from './pages/GroupNew';
import GroupJoin from './pages/GroupJoin';
import GroupDashboard from './pages/GroupDashboard';
import Members from './pages/Members';
import RecordContribution from './pages/RecordContribution';
import MyContributions from './pages/MyContributions';
import Payouts from './pages/Payouts';
import ConfirmPayout from './pages/ConfirmPayout';
import Ledger from './pages/Ledger';
import DisputeNew from './pages/DisputeNew';
import Disputes from './pages/Disputes';
import Activity from './pages/Activity';
import NotificationsPage from './pages/Notifications';
import Admin from './pages/Admin';
import Reports from './pages/Reports';
import GroupSettings from './pages/GroupSettings';
import Profile from './pages/Profile';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/login/verify" element={<LoginVerify />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/new" element={<GroupNew />} />
        <Route path="/groups/join" element={<GroupJoin />} />
        <Route path="/groups/:id" element={<GroupDashboard />} />
        <Route path="/groups/:id/members" element={<Members />} />
        <Route path="/groups/:id/contributions/record" element={<RecordContribution />} />
        <Route path="/groups/:id/contributions/mine" element={<MyContributions />} />
        <Route path="/groups/:id/payouts" element={<Payouts />} />
        <Route path="/groups/:id/payouts/:roundId" element={<ConfirmPayout />} />
        <Route path="/groups/:id/ledger" element={<Ledger />} />
        <Route path="/groups/:id/disputes/new" element={<DisputeNew />} />
        <Route path="/groups/:id/disputes" element={<Disputes />} />
        <Route path="/groups/:id/activity" element={<Activity />} />
        <Route path="/groups/:id/reports" element={<Reports />} />
        <Route path="/groups/:id/settings" element={<GroupSettings />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
      </Route>

      <Route path="/" element={<Navigate to="/groups" replace />} />
      <Route path="*" element={<Navigate to="/groups" replace />} />
      </Routes>
    </>
  );
}
