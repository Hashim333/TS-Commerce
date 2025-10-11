import React, { useEffect, useState } from "react";
import axios from "axios";

const ProfileInfo: React.FC = () => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken") || localStorage.getItem("adminToken");
      if (!token) return;
      const res = await axios.get("http://localhost:5000/api/users/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
    };
    fetchProfile();
  }, []);

  if (!user) return <p>Loading...</p>;

  return (
    <>
      <h2 className="text-center mb-4 fw-bold">My Profile</h2>
      <table className="table table-borderless">
        <tbody>
          <tr>
            <th>Name:</th>
            <td>{user.username}</td>
          </tr>
          <tr>
            <th>Email:</th>
            <td>{user.email}</td>
          </tr>
          <tr>
            <th>Role:</th>
            <td><span className="badge bg-info">{user.role}</span></td>
          </tr>
          <tr>
            <th>Joined:</th>
            <td>{new Date(user.createdAt).toLocaleDateString()}</td>
          </tr>
        </tbody>
      </table>
    </>
  );
};

export default ProfileInfo;
