import React, { useState } from "react";

const OperatorRegister = () => {
  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: "",
    email: "",
    phone: "",
    address: "",
    postcode: "",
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

    // Later
    // axios.post("/api/operator/register", formData);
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
      maxWidth: "650px",
      background: "#fff",
      borderRadius: "12px",
      padding: "35px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    },

    title: {
      textAlign: "center",
      fontSize: "30px",
      fontWeight: "bold",
      marginBottom: "10px",
      color: "#0f172a",
    },

    subtitle: {
      textAlign: "center",
      color: "#64748b",
      marginBottom: "30px",
    },

    row: {
      display: "flex",
      gap: "15px",
    },

    group: {
      marginBottom: "18px",
      flex: 1,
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
      border: "1px solid #CBD5E1",
      borderRadius: "8px",
      fontSize: "15px",
      outline: "none",
      boxSizing: "border-box",
    },

    textarea: {
      width: "100%",
      padding: "12px",
      border: "1px solid #CBD5E1",
      borderRadius: "8px",
      minHeight: "90px",
      resize: "none",
      boxSizing: "border-box",
    },

    button: {
      width: "100%",
      padding: "14px",
      background: "#2563EB",
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      fontSize: "16px",
      cursor: "pointer",
      fontWeight: "600",
      marginTop: "10px",
    },

    login: {
      textAlign: "center",
      marginTop: "20px",
      color: "#64748B",
    },

    link: {
      color: "#2563EB",
      textDecoration: "none",
      fontWeight: "600",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <h2 style={styles.title}>Operator Registration</h2>

        <p style={styles.subtitle}>
          Join AI Car Wash as a Service Provider
        </p>

        <form onSubmit={handleSubmit}>

          <div style={styles.row}>
            <div style={styles.group}>
              <label style={styles.label}>Business Name</label>
              <input
                type="text"
                name="businessName"
                placeholder="Business Name"
                style={styles.input}
                value={formData.businessName}
                onChange={handleChange}
                required
              />
            </div>

            <div style={styles.group}>
              <label style={styles.label}>Owner Name</label>
              <input
                type="text"
                name="ownerName"
                placeholder="Owner Name"
                style={styles.input}
                value={formData.ownerName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.group}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                style={styles.input}
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div style={styles.group}>
              <label style={styles.label}>Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                style={styles.input}
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Business Address</label>
            <textarea
              name="address"
              placeholder="Enter Full Business Address"
              style={styles.textarea}
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Postcode</label>
            <input
              type="text"
              name="postcode"
              placeholder="Enter Postcode"
              style={styles.input}
              value={formData.postcode}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.row}>
            <div style={styles.group}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Password"
                style={styles.input}
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div style={styles.group}>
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
          </div>

          <button type="submit" style={styles.button}>
            Register as Operator
          </button>

        </form>

        <p style={styles.login}>
          Already have an account?{" "}
          <a href="/login-selection" style={styles.link}>
            Login
          </a>
        </p>

      </div>
    </div>
  );
};

export default OperatorRegister;