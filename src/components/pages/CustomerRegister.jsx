import React, { useState } from "react";

const CustomerRegister = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    console.log(formData);

    // Backend API later
    // axios.post("/api/auth/customer/register", formData)
  };

  const styles = {
    page: {
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f4f7fc",
      padding: "40px 20px",
    },

    card: {
      width: "100%",
      maxWidth: "500px",
      background: "#fff",
      borderRadius: "12px",
      padding: "35px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    },

    title: {
      textAlign: "center",
      marginBottom: "10px",
      color: "#0f172a",
      fontSize: "30px",
      fontWeight: "bold",
    },

    subtitle: {
      textAlign: "center",
      color: "#64748b",
      marginBottom: "30px",
    },

    formGroup: {
      marginBottom: "18px",
    },

    label: {
      display: "block",
      marginBottom: "8px",
      fontWeight: "600",
      color: "#334155",
    },

    input: {
      width: "100%",
      padding: "12px",
      border: "1px solid #cbd5e1",
      borderRadius: "8px",
      fontSize: "15px",
      outline: "none",
      boxSizing: "border-box",
    },

    row: {
      display: "flex",
      gap: "15px",
    },

    button: {
      width: "100%",
      padding: "14px",
      border: "none",
      borderRadius: "8px",
      background: "#2563eb",
      color: "#fff",
      fontSize: "16px",
      fontWeight: "600",
      cursor: "pointer",
      marginTop: "10px",
    },

    loginText: {
      textAlign: "center",
      marginTop: "20px",
      color: "#64748b",
    },

    loginLink: {
      color: "#2563eb",
      textDecoration: "none",
      fontWeight: "600",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Customer Registration</h2>

        <p style={styles.subtitle}>
          Create your AI Car Wash customer account
        </p>

        <form onSubmit={handleSubmit}>

          <div style={styles.row}>

            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>First Name</label>

              <input
                type="text"
                name="firstName"
                placeholder="Enter First Name"
                style={styles.input}
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>Last Name</label>

              <input
                type="text"
                name="lastName"
                placeholder="Enter Last Name"
                style={styles.input}
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              style={styles.input}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone Number</label>

            <input
              type="tel"
              name="phone"
              placeholder="Enter Phone Number"
              style={styles.input}
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              style={styles.input}
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Confirm Password</label>

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              style={styles.input}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" style={styles.button}>
            Register
          </button>

        </form>

        <p style={styles.loginText}>
          Already have an account?{" "}
          <a href="/login-selection" style={styles.loginLink}>
            Login
          </a>
        </p>

      </div>
    </div>
  );
};

export default CustomerRegister;