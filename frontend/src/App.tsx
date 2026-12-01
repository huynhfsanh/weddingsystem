import { BankTransactionsPage } from "@/pages/admin/BankTransactionsPage";
import { AttendancePage } from "@/pages/staff/AttendancePage";
import { Navigate, Route, Routes } from "react-router-dom";
import { PublicLayout } from "@/layouts/PublicLayout";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { HomePage } from "@/pages/public/HomePage";
import { PackagesPage } from "@/pages/public/PackagesPage";
import { PackageDetailPage } from "@/pages/public/PackageDetailPage";
import { ContactPage, FaqPage } from "@/pages/public/ContentPages";
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from "@/pages/auth/AuthPages";
import { CustomerDashboardPage } from "@/pages/customer/CustomerDashboardPage";
import { CreateContractPage } from "@/pages/customer/CreateContractPage";
import { ContractDetailPage, ContractsPage, PaymentPage } from "@/pages/customer/ContractsPages";
import { NotificationsPage, PaymentsPage, ProfilePage } from "@/pages/customer/AccountPages";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminContractsPage, AdminPackagesPage, AdminPaymentsPage, AdminUsersPage } from "@/pages/admin/AdminManagementPages";
import { AdminAssignmentDetailPage, AdminAssignmentsPage, AdminContractDetailPage, AdminDamagesPage, AdminPhotosPage } from "@/pages/admin/AdminOperationsPages";
import { AdminAuditPage, AdminSettingsPage } from "@/pages/admin/AdminSupportPages";
import { AdminChatbotPage, AdminFaqPage, AdminStaffRatesPage, AdminSupportRequestsPage } from "@/pages/admin/AdminReferencePages";
import { AdminMenuPage } from "@/pages/admin/AdminMenuPage";
import { AdminContentPage } from "@/pages/admin/AdminContentPage";
import { AdminWebsiteFaqPage } from "@/pages/admin/AdminWebsiteFaqPage";
import { StaffAssignmentDetailPage, StaffAssignmentsPage, StaffCheckPage, StaffDamagePage, StaffDashboardPage } from "@/pages/staff/StaffPages";
import { ForbiddenPage, NotFoundPage } from "@/pages/system/SystemPages";

export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<HomePage />} /><Route path="packages" element={<PackagesPage />} /><Route path="packages/:slug" element={<PackageDetailPage />} /><Route path="faq" element={<FaqPage />} /><Route path="contact" element={<ContactPage />} />
    </Route>
    <Route path="login" element={<LoginPage />} /><Route path="register" element={<RegisterPage />} /><Route path="forgot-password" element={<ForgotPasswordPage />} /><Route path="reset-password" element={<ResetPasswordPage />} /><Route path="forbidden" element={<ForbiddenPage />} />

    <Route element={<ProtectedRoute roles={["CUSTOMER"]} />}><Route element={<CustomerLayout />}>
      <Route path="customer/dashboard" element={<HomePage />} /><Route path="customer/overview" element={<CustomerDashboardPage />} /><Route path="customer/profile" element={<ProfilePage />} /><Route path="customer/packages" element={<PackagesPage embedded />} /><Route path="customer/packages/:slug" element={<PackageDetailPage />} />
      <Route path="customer/contracts" element={<ContractsPage />} /><Route path="customer/contracts/new" element={<CreateContractPage />} /><Route path="customer/contracts/:id" element={<ContractDetailPage />} /><Route path="customer/contracts/:id/payment" element={<PaymentPage />} />
      <Route path="customer/payments" element={<PaymentsPage />} /><Route path="customer/faq" element={<FaqPage />} /><Route path="customer/contact" element={<ContactPage />} /><Route path="customer/notifications" element={<NotificationsPage />} />
    </Route></Route>

    <Route element={<ProtectedRoute roles={["ADMIN"]} />}><Route element={<DashboardLayout />}>
      <Route path="admin/profile" element={<ProfilePage />} />
      <Route path="admin/faqs" element={<AdminWebsiteFaqPage />} />
      <Route path="admin/dashboard" element={<AdminDashboardPage />} /><Route path="admin/users" element={<AdminUsersPage />} /><Route path="admin/users/:id" element={<AdminUsersPage />} />
      <Route path="admin/packages" element={<AdminPackagesPage />} /><Route path="admin/menu-combos" element={<AdminMenuPage />} /><Route path="admin/contracts" element={<AdminContractsPage />} /><Route path="admin/contracts/new" element={<CreateContractPage admin />} /><Route path="admin/contracts/:id" element={<AdminContractDetailPage />} />
      <Route path="admin/bank-transactions" element={<BankTransactionsPage />} /><Route path="admin/payments" element={<AdminPaymentsPage />} /><Route path="admin/assignments" element={<AdminAssignmentsPage />} /><Route path="admin/assignments/:id" element={<AdminAssignmentDetailPage />} />
      <Route path="admin/photos" element={<AdminPhotosPage />} /><Route path="admin/damages" element={<AdminDamagesPage />} /><Route path="admin/damages/:id" element={<AdminDamagesPage />} /><Route path="admin/staff-rates" element={<AdminStaffRatesPage />} />
      <Route path="admin/attendance" element={<AttendancePage admin />} /><Route path="admin/payroll" element={<Navigate to="/admin/attendance" replace />} /><Route path="admin/reports" element={<Navigate to="/admin/attendance" replace />} /><Route path="admin/chatbot" element={<AdminChatbotPage />} /><Route path="admin/chatbot/faqs" element={<AdminFaqPage />} />
      <Route path="admin/support-requests" element={<AdminSupportRequestsPage />} /><Route path="admin/site-content" element={<AdminContentPage />} /><Route path="admin/settings" element={<AdminSettingsPage />} /><Route path="admin/audit-logs" element={<AdminAuditPage />} />
    </Route></Route>

    <Route element={<ProtectedRoute roles={["STAFF"]} />}><Route element={<DashboardLayout />}>
      <Route path="staff/dashboard" element={<StaffDashboardPage />} /><Route path="staff/assignments" element={<StaffAssignmentsPage />} /><Route path="staff/assignments/:id" element={<StaffAssignmentDetailPage />} />
      <Route path="staff/assignments/:id/check-in" element={<StaffCheckPage mode="check-in" />} /><Route path="staff/assignments/:id/check-out" element={<StaffCheckPage mode="check-out" />} /><Route path="staff/assignments/:id/damage" element={<StaffDamagePage />} />
      <Route path="staff/attendance" element={<AttendancePage />} /><Route path="staff/payroll" element={<Navigate to="/staff/attendance" replace />} /><Route path="staff/profile" element={<ProfilePage />} /><Route path="staff/notifications" element={<NotificationsPage />} />
    </Route></Route>

    <Route path="*" element={<NotFoundPage />} />
    <Route path="dashboard" element={<Navigate to="/" replace />} />
  </Routes>;
}
