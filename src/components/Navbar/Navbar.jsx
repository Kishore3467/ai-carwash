import React, { useState, useContext, forwardRef, useImperativeHandle } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Car,
  LogOut,
  LogIn,
  UserPlus,
  Home,
  ClipboardList,
  DollarSign,
  Handshake,
  Calendar,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  UserCircle,
  Bell,
  ChevronDown,
  HelpCircle,
  Store,
  Users,
  BarChart3,
  Star,
} from "lucide-react";
import { AuthContext } from "../../context/AuthContext.jsx";
import api from "../../services/api";
import Register from "../pages/Register";
import Login from "../pages/Login";
import RoleSelectionModal from "../pages/RoleSelectionModal.jsx";

const Navbar = forwardRef((props, ref) => {
  const navigate = useNavigate();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  useImperativeHandle(ref, () => ({
    openLogin: () => {
      setIsRegisterOpen(false);
      setIsLoginOpen(true);
      setIsRoleModalOpen(false);
    },
    openRegister: () => {
      setIsLoginOpen(false);
      setIsRegisterOpen(false);
      setIsRoleModalOpen(true);
    },
    closeModals: () => {
      setIsLoginOpen(false);
      setIsRegisterOpen(false);
      setIsRoleModalOpen(false);
    },
  }));

  // Public links — visible to everyone
const publicNavLinks = [
  { name: "Home", path: "/", icon: <Home size={16} /> },
  { name: "Services", path: "/services", icon: <ClipboardList size={16} /> },
  {
    name: "Manage Bookings",
    action: "manageBookings",
    icon: <ShoppingBag size={16} />
  },
  {
    name: "Order Status",
    path: "/order-status",
    icon: <ClipboardList size={16} />
  },
];

  // Customer menu — trimmed to what a customer actually needs
  const customerNavLinks = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={16} /> },
    { name: "My Bookings", path: "/bookings", icon: <ShoppingBag size={16} /> },
    { name: "My Profile", path: "/profile", icon: <UserCircle size={16} /> },
  ];

  // Partner menu — merged "Today's" + "All" bookings into one, dropped Team Management
  const partnerNavLinks = [
    { name: "Partner Dashboard", path: "/partner/dashboard", icon: <LayoutDashboard size={16} /> },
    { name: "My Shop", path: "/partner/shop", icon: <Store size={16} /> },
    { name: "Bookings", path: "/partner/bookings", icon: <ShoppingBag size={16} /> },
    { name: "Analytics", path: "/partner/analytics", icon: <BarChart3 size={16} /> },
    { name: "Reviews", path: "/partner/reviews", icon: <Star size={16} /> },
    { name: "Earnings", path: "/partner/earnings", icon: <DollarSign size={16} /> },
    { name: "Shop Settings", path: "/partner/settings", icon: <Settings size={16} /> },
  ];

  // Admin menu — merged Reports into Analytics
  const adminNavLinks = [
    { name: "Admin Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard size={16} /> },
    { name: "User Management", path: "/admin/users", icon: <Users size={16} /> },
    { name: "Partner Management", path: "/admin/partners", icon: <Store size={16} /> },
    { name: "All Bookings", path: "/admin/bookings", icon: <ShoppingBag size={16} /> },
    { name: "Analytics & Reports", path: "/admin/analytics", icon: <BarChart3 size={16} /> },
  ];

  const commonDropdownItems = [
    // { name: "Help & Support", path: "/support", icon: <HelpCircle size={16} /> },
  ];

  const getRoleBasedLinks = () => {
    if (!user) return customerNavLinks;
    switch (user.role) {
      case "admin":
        return adminNavLinks;
      case "partner":
        return partnerNavLinks;
      case "customer":
      default:
        return customerNavLinks;
    }
  };

  const getRoleDisplay = () => {
    if (!user) return "Customer";
    switch (user.role) {
      case "admin":
        return "Administrator";
      case "partner":
        return "Partner";
      case "customer":
      default:
        return "Customer";
    }
  };

  const getRoleBadgeColor = () => {
    if (!user) return "#64748B";
    switch (user.role) {
      case "admin":
        return "#EF4444";
      case "partner":
        return "#F59E0B";
      case "customer":
      default:
        return "#2563EB";
    }
  };

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
    navigate("/");
  };

  const handlePartnerClick = () => {
    navigate("/partner/register");
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleOpenRegister = () => {
    setIsLoginOpen(false);
    setIsRegisterOpen(false);
    setIsRoleModalOpen(true);
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleOpenLogin = () => {
    setIsRegisterOpen(false);
    setIsRoleModalOpen(false);
    setIsLoginOpen(true);
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleRoleSelect = (role) => {
    if (role === "customer") {
      setIsRoleModalOpen(false);
      setIsRegisterOpen(true);
    } else if (role === "partner") {
      setIsRoleModalOpen(false);
      navigate("/partner/register");
    }
  };

  const handleLoginFromRoleModal = () => {
    setIsRoleModalOpen(false);
    setIsLoginOpen(true);
  };

  const handleBookNowClick = () => {
    if (isAuthenticated) {
      navigate("/booking");
    } else {
      setIsLoginOpen(true);
    }
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleDropdownToggle = () => setIsDropdownOpen((prev) => !prev);
  const handleMobileMenuToggle = () => setIsMobileMenuOpen((prev) => !prev);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest(".user-dropdown")) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const roleLinks = getRoleBasedLinks();

  const styles = {
    header: {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      backgroundColor: "#ffffff",
      boxShadow: "0 1px 2px rgba(16,24,40,0.06)",
      borderBottom: "1px solid #EEF1F5",
      zIndex: 999,
      fontFamily: "'DM Sans', sans-serif",
    },
    container: {
      maxWidth: "1280px",
      margin: "0 auto",
      padding: "0 24px",
      textAlign: "left",
    },
    flexContainer: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: "72px",
    },
    logo: {
      display: "flex",
      alignItems: "center",
      gap: "11px",
      textDecoration: "none",
    },
    logoIcon: {
      width: "40px",
      height: "40px",
      borderRadius: "12px",
      backgroundColor: "#2563EB",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#ffffff",
      flexShrink: 0,
    },
    logoText: {
      fontSize: "25px",
      fontWeight: "800",
      color: "#030a1c",
      margin: 0,
      letterSpacing: "-0.01em",
      lineHeight: 1.2,
    },
    logoSubtext: {
      fontSize: "11.5px",
      color: "#98A2B3",
      margin: 0,
      fontWeight: "500",
    },
    desktopNav: {
      display: "none",
      alignItems: "center",
      gap: "2px",
    },
    navLink: {
      color: "#475569",
      textDecoration: "none",
      transition: "all 0.15s ease",
      padding: "8px 14px",
      borderRadius: "9px",
      fontSize: "13.5px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "6px",
    },
    navLinkActive: {
      color: "#2563EB",
      backgroundColor: "#EFF4FF",
    },
    rightSection: {
      display: "none",
      alignItems: "center",
      gap: "10px",
    },
    loginBtn: {
      padding: "9px 18px",
      borderRadius: "10px",
      border: "1.5px solid #E4E8EE",
      backgroundColor: "transparent",
      color: "#374151",
      transition: "all 0.15s ease",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "13.5px",
      fontWeight: "600",
    },
    registerBtn: {
      padding: "9px 18px",
      borderRadius: "10px",
      border: "none",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      transition: "background-color 0.15s ease",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "13.5px",
      fontWeight: "600",
    },
    bookBtn: {
      padding: "9px 20px",
      borderRadius: "10px",
      border: "none",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      transition: "background-color 0.15s ease",
      fontSize: "13.5px",
      fontWeight: "700",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      cursor: "pointer",
      boxShadow: "0 2px 8px rgba(37,99,235,0.24)",
    },
    becomePartnerBtn: {
      padding: "9px 16px",
      borderRadius: "10px",
      border: "1.5px solid #FBBF6B",
      backgroundColor: "#FFFBEB",
      color: "#D97706",
      transition: "all 0.15s ease",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "13px",
      fontWeight: "700",
    },
    userSection: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      position: "relative",
    },
    userAvatar: {
      width: "38px",
      height: "38px",
      borderRadius: "50%",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "700",
      fontSize: "15px",
      cursor: "pointer",
    },
    userInfo: {
      display: "flex",
      flexDirection: "column",
      cursor: "pointer",
      lineHeight: 1.3,
    },
    userName: {
      fontSize: "13.5px",
      fontWeight: "700",
      color: "#0F172A",
    },
    roleBadgeInline: {
      fontSize: "10.5px",
      fontWeight: "700",
      padding: "1px 8px",
      borderRadius: "50px",
      width: "fit-content",
    },
    dropdownToggle: {
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "#98A2B3",
      padding: "0",
      display: "flex",
      alignItems: "center",
    },
    dropdown: {
      position: "absolute",
      top: "52px",
      right: "0",
      backgroundColor: "#ffffff",
      borderRadius: "14px",
      boxShadow: "0 12px 28px rgba(16,24,40,0.14)",
      minWidth: "280px",
      padding: "8px",
      border: "1px solid #EEF1F5",
      display: isDropdownOpen ? "block" : "none",
      zIndex: 100,
      maxHeight: "80vh",
      overflowY: "auto",
    },
    dropdownHeader: {
      padding: "12px 14px",
      borderBottom: "1px solid #F1F4F8",
      marginBottom: "6px",
    },
    dropdownUser: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    dropdownAvatar: {
      width: "42px",
      height: "42px",
      borderRadius: "50%",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "700",
      fontSize: "17px",
      flexShrink: 0,
    },
    dropdownUserName: {
      fontSize: "14.5px",
      fontWeight: "700",
      color: "#0F172A",
    },
    dropdownUserEmail: {
      fontSize: "12px",
      color: "#98A2B3",
    },
    dropdownRole: {
      fontSize: "10.5px",
      color: "#ffffff",
      padding: "2px 9px",
      borderRadius: "50px",
      marginTop: "5px",
      display: "inline-block",
      fontWeight: "700",
    },
    dropdownSection: {
      padding: "6px 14px 4px",
      fontSize: "10.5px",
      fontWeight: "700",
      color: "#98A2B3",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      marginTop: "6px",
    },
    dropdownItem: {
      display: "flex",
      alignItems: "center",
      gap: "11px",
      padding: "9px 14px",
      color: "#374151",
      textDecoration: "none",
      borderRadius: "9px",
      transition: "background-color 0.15s ease",
      fontSize: "13.5px",
      fontWeight: "600",
      cursor: "pointer",
      background: "none",
      border: "none",
      width: "100%",
      textAlign: "left",
    },
    dropdownDivider: {
      height: "1px",
      backgroundColor: "#F1F4F8",
      margin: "6px 0",
    },
    mobileMenuBtn: {
      display: "block",
      border: "none",
      background: "none",
      cursor: "pointer",
      padding: 0,
      color: "#374151",
    },
    notificationBtn: {
      position: "relative",
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "#667085",
      padding: "8px",
      borderRadius: "50%",
      transition: "background-color 0.15s ease",
      display: "flex",
    },
    notificationBadge: {
      position: "absolute",
      top: "6px",
      right: "6px",
      width: "7px",
      height: "7px",
      backgroundColor: "#EF4444",
      borderRadius: "50%",
      border: "2px solid #ffffff",
    },
    mobilePanel: {
      display: isMobileMenuOpen ? "block" : "none",
      borderTop: "1px solid #EEF1F5",
      padding: "12px 24px 20px",
      backgroundColor: "#ffffff",
    },
    mobileSectionLabel: {
      fontSize: "10.5px",
      fontWeight: "700",
      color: "#98A2B3",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      margin: "14px 0 6px",
    },
    mobileLink: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "10px 4px",
      color: "#374151",
      textDecoration: "none",
      fontSize: "14px",
      fontWeight: "600",
      borderBottom: "1px solid #F8FAFC",
    },
  };

  return (
    <>
      <header style={styles.header}>

        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        `}</style>
        <div style={styles.container}>
          <div style={styles.flexContainer}>
            {/* Logo */}
            <Link to="/" style={styles.logo}>
             <img src="/images/logo1.png" height="80px" width="80px">
             </img>
              <div>
                <h1 style={styles.logoText}>Washora</h1>
              </div>
            </Link>

            {/* Desktop Nav */}
       <nav className="desktop-nav" style={styles.desktopNav}>
  {publicNavLinks.map((item) => (
    <Link
      key={item.name}
      to={item.path || "#"}
      onClick={(e) => {
        if (item.action === "manageBookings") {
          e.preventDefault();
          navigate("/manage-bookings");
        }

        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }}
      style={styles.navLink}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "#F8FAFC";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      {item.icon}
      {item.name}
    </Link>
  ))}
</nav>

            {/* Right Section */}
            <div className="right-section" style={styles.rightSection}>
              {isAuthenticated ? (
                <div className="user-dropdown" style={styles.userSection}>
                  <button
                    style={styles.notificationBtn}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F8FAFC")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <Bell size={19} />
                    <span style={styles.notificationBadge}></span>
                  </button>

                  {/* <button
                    onClick={handleBookNowClick}
                    style={styles.bookBtn}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1D4ED8")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563EB")}
                  >
                    <Calendar size={15} />
                    Book Now
                  </button> */}

                  <div style={styles.userAvatar} onClick={handleDropdownToggle}>
                    {user?.firstName?.[0] || "U"}
                  </div>

                  <div style={styles.userInfo} onClick={handleDropdownToggle}>
                    <span style={styles.userName}>
                      {user?.firstName} {user?.lastName?.[0]}.
                    </span>
                    {/* Role shown once, as a single pill */}
                    <span
                      style={{
                        ...styles.roleBadgeInline,
                        backgroundColor: getRoleBadgeColor() + "1A",
                        color: getRoleBadgeColor(),
                      }}
                    >
                      {getRoleDisplay()}
                    </span>
                  </div>

                  <button style={styles.dropdownToggle} onClick={handleDropdownToggle}>
                    <ChevronDown size={17} />
                  </button>

                  {/* Dropdown */}
                  <div style={styles.dropdown}>
                    <div style={styles.dropdownHeader}>
                      <div style={styles.dropdownUser}>
                        <div style={styles.dropdownAvatar}>{user?.firstName?.[0] || "U"}</div>
                        <div>
                          <div style={styles.dropdownUserName}>
                            {user?.firstName} {user?.lastName}
                          </div>
                          <div style={styles.dropdownUserEmail}>{user?.email}</div>
                          {/* Role shown once here too */}
                          <span style={{ ...styles.dropdownRole, backgroundColor: getRoleBadgeColor() }}>
                            {getRoleDisplay()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={styles.dropdownSection}>Menu</div>
                    {roleLinks.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        style={styles.dropdownItem}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F8FAFC")}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        {item.icon}
                        {item.name}
                      </Link>
                    ))}

                    <div style={styles.dropdownDivider} />

                    {commonDropdownItems.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        style={styles.dropdownItem}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F8FAFC")}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        {item.icon}
                        {item.name}
                      </Link>
                    ))}

                    <div style={styles.dropdownDivider} />

                    <button
                      style={{ ...styles.dropdownItem, color: "#DC2626" }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FEF2F2")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    onClick={handlePartnerClick}
                    style={styles.becomePartnerBtn}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#FEF3C7";
                      e.currentTarget.style.borderColor = "#D97706";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#FFFBEB";
                      e.currentTarget.style.borderColor = "#FBBF6B";
                    }}
                  >
                    <Handshake size={15} />
                    Become a Partner
                  </button>

                  <button
                    style={styles.loginBtn}
                    onClick={handleOpenLogin}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#2563EB";
                      e.currentTarget.style.color = "#2563EB";
                      e.currentTarget.style.backgroundColor = "#EFF4FF";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#E4E8EE";
                      e.currentTarget.style.color = "#374151";
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <LogIn size={15} />
                    Login
                  </button>

                  {/* <button
                    style={styles.registerBtn}
                    onClick={handleOpenRegister}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1D4ED8")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563EB")}
                  >
                    <UserPlus size={15} />
                    Register
                  </button> */}

                  {/* <button
                    onClick={handleBookNowClick}
                    style={styles.bookBtn}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1D4ED8")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563EB")}
                  >
                    <Calendar size={15} />
                    Book Now
                  </button> */}
                </>
              )}
            </div>

            {/* Mobile menu toggle — now functional */}
            <button
              className="mobile-menu-btn"
              style={styles.mobileMenuBtn}
              onClick={handleMobileMenuToggle}
            >
              {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {/* Mobile Panel */}
        <div className="mobile-panel" style={styles.mobilePanel}>
  {publicNavLinks.map((item) => (
  <React.Fragment key={item.name}>
    {item.action === "manageBookings" ? (
      <button
        type="button"
        onClick={() => {
          navigate("/manage-bookings");
          setIsMobileMenuOpen(false);
        }}
        style={{
          ...styles.mobileLink,
          width: "100%",
          background: "transparent",
          border: "none",
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        {item.icon}
        {item.name}
      </button>
    ) : (
      <Link
        to={item.path}
        style={styles.mobileLink}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        {item.icon}
        {item.name}
      </Link>
    )}
  </React.Fragment>
))}

          {isAuthenticated ? (
            <>
              <div style={styles.mobileSectionLabel}>{getRoleDisplay()} Menu</div>
              {roleLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  style={styles.mobileLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.icon}
                  {item.name}
                </Link>
              ))}
              <button
                onClick={handleBookNowClick}
                style={{ ...styles.bookBtn, width: "100%", justifyContent: "center", marginTop: "14px" }}
              >
                <Calendar size={15} />
                Book Now
              </button>
              <button
                onClick={handleLogout}
                style={{
                  ...styles.loginBtn,
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "10px",
                  color: "#DC2626",
                  borderColor: "#FCD3D3",
                }}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" }}>
              <button
                onClick={handlePartnerClick}
                style={{ ...styles.becomePartnerBtn, width: "100%", justifyContent: "center" }}
              >
                <Handshake size={15} />
                Become a Partner
              </button>
              <button
                onClick={handleOpenLogin}
                style={{ ...styles.loginBtn, width: "100%", justifyContent: "center" }}
              >
                <LogIn size={15} />
                Login
              </button>
              {/* <button
                onClick={handleOpenRegister}
                style={{ ...styles.registerBtn, width: "100%", justifyContent: "center" }}
              >
                <UserPlus size={15} />
                Register
              </button>
              <button
                onClick={handleBookNowClick}
                style={{ ...styles.bookBtn, width: "100%", justifyContent: "center" }}
              >
                <Calendar size={15} />
                Book Nows
              </button> */}
            </div>
          )}
        </div>

        <style>
          {`
            @media (min-width: 1024px) {
              .desktop-nav { display: flex !important; }
              .right-section { display: flex !important; }
              .mobile-menu-btn { display: none !important; }
              .mobile-panel { display: none !important; }
            }
          `}
        </style>
      </header>

      <Register isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} onSwitchToLogin={handleOpenLogin} />

      <Login isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onSwitchToRegister={handleOpenRegister} />

      <RoleSelectionModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        onSelectRole={handleRoleSelect}
        onLoginClick={handleLoginFromRoleModal}
      />
    </>
  );
});

Navbar.displayName = "Navbar";

export default Navbar;