import React, { useContext, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import Navbar from "./components/Navbar/Navbar";

// Pages
import Home from "./components/pages/Home";
import Register from "./components/pages/Register";
import Login from "./components/pages/Login";
import Dashboard from "./components/pages/Dashboard";
import BookingForm from "./components/pages/BookingForm";
import Bookings from "./components/pages/Bookings";
import BookingDetails from "./components/pages/BookingDetails";
import CarWashLocator from "./components/pages/CarWashLocator";
import PartnerRegistration from "./components/pages/PartnerRegistration";
import PartnerDashboard from "./components/pages/PartnerDashboard";

import GoogleAuthSuccess from './components/pages/GoogleAuthSuccess';

import ManageBookings from "./components/pages/Customer/ManageBookings";
import ReviewForm from "./components/Review/ReviewForm";
import ReviewPage from "./components/pages/ReviewPage";
import Services from "./components/Services";
import OrderStatus from "./components/pages/OrderStatus";
// ✅ Admin Pages
import AdminDashboard from "./components/pages/admin/AdminDashboard";
import PartnerManagement from "./components/pages/admin/PartnerManagement";
import PartnerBookings from './components/pages/Partner/PartnerBookings';

// ✅ Customer Tracking Page
import TrackPartner from './components/pages/TrackPartner';

// ✅ Partner Settings
import PartnerSettings from './components/pages/Partner/PartnerSettings';

// ✅ Payment Pages
import PaymentSuccess from './components/pages/PaymentSuccess';
import PaymentCancelled from './components/pages/PaymentCancelled';
import BookingCheckout from './components/pages/BookingCheckout';

// ✅ Role Selection Modal (Optional - if you want to show it on route level)
// import RoleSelectionModal from "./components/Navbar/RoleSelectionModal";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "18px",
        color: "#64748B"
      }}>
        Loading...
      </div>
    );
  }
  

  
  return children;
};

// ✅ Partner Route Protection - Only partners can access
const PartnerRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "18px",
        color: "#64748B"
      }}>
        Loading...
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Check if user has partner or admin role
  if (user?.role !== 'partner' && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// ✅ Admin Route Protection - Only admin can access
const AdminRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "18px",
        color: "#64748B"
      }}>
        Loading...
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// App Content Component
const AppContent = () => {
  const { token, refreshToken, logout, user } = useContext(AuthContext);
  
  // Set global references for axios interceptors
  useEffect(() => {
    window.__authToken = token;
    window.__refreshToken = refreshToken;
    window.__handleLogout = logout;
    window.__user = user;
  }, [token, refreshToken, logout, user]);
  
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Page Content */}
      <main className="pt-20">
        <Routes>
          {/* ========== PUBLIC ROUTES ========== */}
          <Route path="/" element={<Home />} />
          {/* <Route path="/services" element={<CarWashLocator />} /> */}
          
          {/* ✅ Updated Register Routes - Redirect to role selection handled by Navbar */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          
          {/* ✅ Partner Registration - PUBLIC ROUTE */}
          <Route 
            path="/partner/register" 
            element={<PartnerRegistration />} 
          />
          
          {/* ✅ Payment Success/Cancel - PUBLIC ROUTES (for Stripe redirect) */}
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/cancel" element={<PaymentCancelled />} />

          <Route path="/auth/google-success" element={<GoogleAuthSuccess />} />
<Route
  path="/manage-bookings"
  element={<ManageBookings />}
/>

<Route
  path="/order-status"
  element={<OrderStatus />}
/>

<Route
  path="/review/:bookingId"
  element={<ReviewPage />}
/>

<Route path="/services" element={<Services />} />
          
          {/* ========== PROTECTED ROUTES ========== */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
         <Route 
  path="/booking" 
  element={<BookingForm />} 
/>
          
          {/* ✅ My Bookings Route */}
          <Route 
            path="/bookings" 
            element={
              <ProtectedRoute>
                <Bookings />
              </ProtectedRoute>
            } 
          />
          
          {/* ========== Booking Details Route ========== */}
          <Route 
            path="/bookings/:id" 
            element={
              <ProtectedRoute>
                <BookingDetails />
              </ProtectedRoute>
            } 
          />

          {/* ✅ Checkout Route */}
          <Route 
            path="/checkout/:bookingId" 
            element={
              <ProtectedRoute>
                <BookingCheckout />
              </ProtectedRoute>
            } 
          />

          {/* ========== 🚗 Car Wash Locator Route ========== */}
          <Route 
            path="/car-wash-locator" 
            element={
              <ProtectedRoute>
                <CarWashLocator />
              </ProtectedRoute>
            } 
          />

          {/* ✅ Customer Profile Route */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Dashboard /> {/* Or create a separate Profile component */}
              </ProtectedRoute>
            } 
          />

          {/* ✅ Customer Booking History */}
          <Route 
            path="/history" 
            element={
              <ProtectedRoute>
                <Bookings /> {/* Or create a separate History component */}
              </ProtectedRoute>
            } 
          />

          {/* ========== 👥 PARTNER ROUTES ========== */}
          <Route 
            path="/partner/dashboard" 
            element={
              <PartnerRoute>
                <PartnerDashboard />
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Shop Management */}
          <Route 
            path="/partner/shop" 
            element={
              <PartnerRoute>
                <PartnerDashboard /> {/* Or create a separate Shop component */}
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Today's Bookings */}
          <Route 
            path="/partner/today-bookings" 
            element={
              <PartnerRoute>
                <PartnerBookings />
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner All Bookings */}
          <Route 
            path="/partner/bookings" 
            element={
              <PartnerRoute>
                <PartnerBookings />
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Team Management */}
          <Route 
            path="/partner/team" 
            element={
              <PartnerRoute>
                <PartnerDashboard /> {/* Or create a separate Team component */}
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Analytics */}
          <Route 
            path="/partner/analytics" 
            element={
              <PartnerRoute>
                <PartnerDashboard /> {/* Or create a separate Analytics component */}
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Reviews */}
          <Route 
            path="/partner/reviews" 
            element={
              <PartnerRoute>
                <PartnerDashboard /> {/* Or create a separate Reviews component */}
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Earnings */}
          <Route 
            path="/partner/earnings" 
            element={
              <PartnerRoute>
                <PartnerDashboard /> {/* Or create a separate Earnings component */}
              </PartnerRoute>
            } 
          />

          {/* ✅ Partner Settings Route */}
          <Route 
            path="/partner/settings" 
            element={
              <PartnerRoute>
                <PartnerSettings />
              </PartnerRoute>
            } 
          />

          {/* ========== 📍 LIVE TRACKING ROUTES ========== */}
          {/* ✅ Customer tracks their booking */}
          <Route 
            path="/track/:bookingId" 
            element={
              <ProtectedRoute>
                <TrackPartner />
              </ProtectedRoute>
            } 
          />

          {/* ✅ Partner tracking a booking (same component but partner mode) */}
          <Route 
            path="/partner/track/:bookingId" 
            element={
              <PartnerRoute>
                <TrackPartner />
              </PartnerRoute>
            } 
          />

          {/* ========== 👑 ADMIN ROUTES ========== */}
          <Route 
            path="/admin/dashboard" 
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } 
          />

          <Route 
            path="/admin/users" 
            element={
              <AdminRoute>
                <PartnerManagement /> {/* Or create a separate UserManagement component */}
              </AdminRoute>
            } 
          />

          <Route 
            path="/admin/partners" 
            element={
              <AdminRoute>
                <PartnerManagement />
              </AdminRoute>
            } 
          />

          <Route 
            path="/admin/bookings" 
            element={
              <AdminRoute>
                <AdminDashboard /> {/* Or create a separate AdminBookings component */}
              </AdminRoute>
            } 
          />

          <Route 
            path="/admin/analytics" 
            element={
              <AdminRoute>
                <AdminDashboard /> {/* Or create a separate AdminAnalytics component */}
              </AdminRoute>
            } 
          />

          <Route 
            path="/admin/reports" 
            element={
              <AdminRoute>
                <AdminDashboard /> {/* Or create a separate AdminReports component */}
              </AdminRoute>
            } 
          />

          <Route 
            path="/admin/settings" 
            element={
              <AdminRoute>
                <PartnerSettings /> {/* Or create a separate AdminSettings component */}
              </AdminRoute>
            } 
          />

          {/* ✅ Common Routes */}
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <PartnerSettings /> {/* Or create a common Settings component */}
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/support" 
            element={
              <ProtectedRoute>
                <div style={{ padding: "40px", textAlign: "center" }}>
                  <h2>Help & Support</h2>
                  <p>Coming soon...</p>
                </div>
              </ProtectedRoute>
            } 
          />
          
          {/* ========== 404 - Page Not Found ========== */}
          <Route path="*" element={
            <div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "60vh",
              textAlign: "center",
              padding: "20px"
            }}>
              <h1 style={{ fontSize: "72px", color: "#2563EB", margin: 0 }}>404</h1>
              <h2 style={{ color: "#0F172A", margin: "16px 0" }}>Page Not Found</h2>
              <p style={{ color: "#64748B", maxWidth: "400px" }}>
                Oops! The page you're looking for doesn't exist.
              </p>
              <a 
                href="/" 
                style={{
                  marginTop: "24px",
                  padding: "12px 32px",
                  backgroundColor: "#2563EB",
                  color: "#ffffff",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: "500"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#1d4ed8";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#2563EB";
                }}
              >
                Go Back Home
              </a>
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;