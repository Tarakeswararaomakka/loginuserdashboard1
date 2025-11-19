import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const api = axios.create({
  baseURL: "https://loginuserdashboard.onrender.com/api",
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState(null);

  const [editingUserId, setEditingUserId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    role: "User",
    status: "active",
  });

  const [updateLoading, setUpdateLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) setCurrentUser(JSON.parse(userData));
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users/all"); // Correct API path
      setUsers(res.data);
    } catch (err) {
      setError("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete user?")) return;

    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter((u) => u._id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  const startEditing = (user) => {
    setEditingUserId(user._id);
    setEditFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
  };

  const updateUser = async (id) => {
    setUpdateLoading(true);
    try {
      await api.put(`/users/${id}`, editFormData);
      setUsers(
        users.map((u) => (u._id === id ? { ...u, ...editFormData } : u))
      );
      setEditingUserId(null);
    } catch {
      alert("Update failed");
    }
    setUpdateLoading(false);
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <h1>User Management</h1>

        <button onClick={logout} className="logout-btn">
          Logout
        </button>

        {loading ? (
          <div>Loading...</div>
        ) : (
          <table className="styled-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Profile</th>
                <th>Name</th>
                <th>Email</th>
                <th>Date Created</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user, i) => (
                <tr key={user._id}>
                  <td>{i + 1}</td>

                  <td>
                    <img
                      src={`https://loginuserdashboard.onrender.com/uploads/${user.photo}`}
                      className="profile-pic"
                    />
                  </td>
                  <td>
                    {editingUserId === user._id ? (
                      <input
                        name="name"
                        value={editFormData.name}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            name: e.target.value,
                          })
                        }
                      />
                    ) : (
                      user.name
                    )}
                  </td>

                  <td>{user.email}</td>

                  <td>{new Date(user.dateCreated).toLocaleDateString()}</td>

                  <td>
                    {editingUserId === user._id ? (
                      <select
                        value={editFormData.role}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            role: e.target.value,
                          })
                        }
                      >
                        <option value="Admin">Admin</option>
                        <option value="User">User</option>
                      </select>
                    ) : (
                      user.role
                    )}
                  </td>

                  <td>
                    {editingUserId === user._id ? (
                      <select
                        value={editFormData.status}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            status: e.target.value,
                          })
                        }
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    ) : (
                      user.status
                    )}
                  </td>

                  <td>
                    {editingUserId === user._id ? (
                      <button onClick={() => updateUser(user._id)}>Save</button>
                    ) : (
                      <>
                        <button onClick={() => startEditing(user)}>Edit</button>
                        <button onClick={() => deleteUser(user._id)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
