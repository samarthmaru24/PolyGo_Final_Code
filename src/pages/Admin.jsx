import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, UserPlus, Edit, Trash2, Key, CheckCircle, XCircle, Search, Mail, Phone, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Admin() {
  const { token } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    employeeId: '',
    mobile: '',
    email: '',
    department: '',
    role: 'Employee',
    username: '',
    password: '',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'Active'
  });

  const fetchEmployees = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      toast.error('Failed to load employees');
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingId ? `http://localhost:5000/api/users/${editingId}` : 'http://localhost:5000/api/users';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success(editingId ? 'Employee updated' : 'Employee added');
        setShowModal(false);
        fetchEmployees();
      } else {
        toast.error(data.error || 'Operation failed');
      }
    } catch (err) {
      toast.error('Server error');
    }
  };

  const handleEdit = (emp) => {
    setFormData({ ...emp, password: '' });
    setEditingId(emp.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Employee deleted');
        fetchEmployees();
      }
    } catch (err) {
      toast.error('Deletion failed');
    }
  };

  const resetPassword = async (id) => {
    const newPassword = prompt('Enter new password for this user:');
    if (!newPassword) return;

    try {
      const res = await fetch(`http://localhost:5000/api/users/${id}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ newPassword })
      });
      if (res.ok) toast.success('Password reset successfully');
      else toast.error('Reset failed');
    } catch (err) {
      toast.error('Server error');
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const q = (searchTerm || '').toLowerCase();
    if (!q) return true;
    return (
      (emp.fullName || '').toLowerCase().includes(q) || 
      (emp.employeeId || '').toLowerCase().includes(q) ||
      (emp.department || '').toLowerCase().includes(q) ||
      (emp.role || '').toLowerCase().includes(q) ||
      (emp.username || '').toLowerCase().includes(q) ||
      (emp.email || '').toLowerCase().includes(q)
    );
  });

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const adminStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

    .admin-wrapper {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      min-height: calc(100vh - 72px);
      padding: 2.5rem 3rem;
      background: var(--bg-muted-alt);
      color: var(--text-strong);
    }

    /* Premium Header Card */
    .admin-header-card {
      background: linear-gradient(135deg, #064e3b 0%, #10b981 100%);
      border-radius: 32px;
      padding: 3rem 4rem;
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 3rem;
      box-shadow: 0 20px 40px rgba(16, 185, 129, 0.25);
      position: relative;
      overflow: hidden;
    }

    .admin-header-card::before {
      content: '';
      position: absolute;
      top: -50%; left: -20%; width: 60%; height: 200%;
      background: rgba(255,255,255,0.05);
      transform: rotate(30deg);
      pointer-events: none;
    }

    .header-content h1 {
      font-size: 2.5rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 0.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .header-content p {
      font-size: 1.1rem;
      font-weight: 500;
      color: #d1fae5;
    }

    .add-btn {
      background: white;
      color: #064e3b;
      font-size: 1.05rem;
      font-weight: 800;
      padding: 1rem 2.5rem;
      border-radius: 999px; /* Pill Shape */
      display: inline-flex;
      align-items: center;
      gap: 0.8rem;
      border: none;
      cursor: pointer;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      transition: all 0.2s;
    }

    .add-btn:hover {
      transform: translateY(-3px);
      box-shadow: 0 15px 30px rgba(0,0,0,0.15);
      background: var(--bg-muted);
    }

    /* Controls Bar */
    .controls-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding: 0 1rem;
    }

    .controls-title {
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .search-box {
      position: relative;
      width: 350px;
    }

    .search-input {
      width: 100%;
      padding: 0.9rem 1.2rem 0.9rem 3rem;
      border-radius: 999px;
      border: 1px solid var(--border-light);
      background: white;
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--text-strong);
      transition: all 0.2s;
      outline: none;
      font-family: inherit;
    }

    .search-input:focus {
      border-color: #10b981;
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
    }

    .search-icon {
      position: absolute;
      left: 1.2rem;
      top: 50%;
      transform: translateY(-50%);
      color: #94a3b8;
    }

    /* Floating Rows Grid */
    .emp-list-header {
      display: grid;
      grid-template-columns: 2.5fr 2fr 1.5fr 1fr 1fr;
      padding: 0 2.5rem 1rem 2.5rem;
      color: var(--text-muted);
      font-weight: 800;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .emp-row {
      background: white;
      border-radius: 24px;
      padding: 1.5rem 2.5rem;
      display: grid;
      grid-template-columns: 2.5fr 2fr 1.5fr 1fr 1fr;
      align-items: center;
      margin-bottom: 1rem;
      box-shadow: 0 4px 15px rgba(148, 163, 184, 0.05);
      transition: all 0.2s;
      border: 1px solid transparent;
    }

    .emp-row:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 30px var(--shadow-color-sm);
      border-color: var(--border-light);
    }

    /* Cell Styles */
    .cell-user {
      display: flex;
      align-items: center;
      gap: 1.2rem;
    }

    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #a7f3d0 0%, #10b981 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.1rem;
      box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2);
    }

    .user-name { font-weight: 800; font-size: 1.1rem; color: var(--text-strong); margin-bottom: 0.2rem; }
    .user-id { font-size: 0.85rem; font-weight: 600; color: var(--text-muted); display: flex; align-items: center; gap: 0.4rem; }

    .cell-contact {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .contact-item { font-size: 0.9rem; font-weight: 500; color: #475569; display: flex; align-items: center; gap: 0.5rem; }

    .role-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.5rem 1rem;
      border-radius: 999px; /* Pill */
      font-size: 0.85rem;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .role-admin { background: #fee2e2; color: #b91c1c; }
    .role-supervisor { background: #e0e7ff; color: #4338ca; }
    .role-security { background: #fef3c7; color: #b45309; }
    .role-driver { background: #d1fae5; color: #047857; }
    .role-employee { background: var(--bg-muted); color: var(--text-sec); }

    .dept-text { font-size: 0.85rem; font-weight: 600; color: var(--text-muted); margin-top: 0.5rem; margin-left: 0.2rem;}

    .status-active { color: #10b981; font-weight: 800; display: flex; align-items: center; gap: 0.4rem; font-size: 0.9rem;}
    .status-inactive { color: #94a3b8; font-weight: 800; display: flex; align-items: center; gap: 0.4rem; font-size: 0.9rem;}

    .action-btns {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    .btn-icon {
      width: 40px; height: 40px;
      border-radius: 50%;
      border: none;
      background: var(--bg-muted-alt);
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-icon:hover { background: var(--border-light); color: var(--text-strong); transform: scale(1.05); }
    .btn-icon.edit:hover { background: #eff6ff; color: #3b82f6; }
    .btn-icon.delete:hover { background: #fef2f2; color: #ef4444; }
    .btn-icon.key:hover { background: #fffbeb; color: #f59e0b; }

    /* Modal Form Styles */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 32px;
      padding: 3rem;
      width: 100%;
      max-width: 800px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 25px 50px rgba(0,0,0,0.25);
      animation: modalSlideIn 0.3s ease-out forwards;
    }

    @keyframes modalSlideIn {
      from { opacity: 0; transform: translateY(20px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .modal-title {
      font-size: 2rem;
      font-weight: 800;
      color: var(--text-strong);
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid var(--bg-muted);
    }

    .modal-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    .modal-input, .modal-select {
      width: 100%;
      padding: 1rem 1.4rem;
      border-radius: 16px;
      border: 1px solid var(--border-light);
      background: var(--bg-muted-alt);
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-strong);
      transition: all 0.2s;
      outline: none;
      font-family: inherit;
    }

    .modal-input:focus, .modal-select:focus {
      background: white;
      border-color: #10b981;
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
    }

    .modal-label {
      display: block;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--text-sec);
      margin-bottom: 0.5rem;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 2.5rem;
      padding-top: 2rem;
      border-top: 2px solid var(--bg-muted);
    }

    .btn-cancel {
      padding: 1rem 2rem;
      border-radius: 999px;
      font-weight: 700;
      color: var(--text-muted);
      background: transparent;
      border: none;
      cursor: pointer;
      transition: background 0.2s;
    }
    .btn-cancel:hover { background: var(--bg-muted); color: var(--text-strong); }

    .btn-save {
      padding: 1rem 2.5rem;
      border-radius: 999px;
      font-weight: 800;
      color: white;
      background: #10b981;
      border: none;
      cursor: pointer;
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
      transition: all 0.2s;
    }
    .btn-save:hover {
      background: #059669;
      transform: translateY(-2px);
      box-shadow: 0 12px 25px rgba(16, 185, 129, 0.4);
    }
  `;

  return (
    <div className="admin-wrapper animate-fade-in">
      <style>{adminStyles}</style>

      {/* Premium Header */}
      <div className="admin-header-card">
        <div className="header-content">
          <h1><Shield size={36} fill="rgba(255,255,255,0.2)" /> Super Admin Panel</h1>
          <p>Manage organizational access, roles, and the master employee directory.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ fullName: '', employeeId: '', mobile: '', email: '', department: '', role: 'Employee', username: '', password: '', joiningDate: new Date().toISOString().split('T')[0], status: 'Active' });
            setShowModal(true);
          }}
          className="add-btn"
        >
          <UserPlus size={22} /> Add Employee
        </button>
      </div>

      {/* Controls Bar */}
      <div className="controls-bar">
        <h2 className="controls-title">Employee Directory</h2>
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by name, ID or department..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Employee List */}
      <div>
        <div className="emp-list-header">
          <div>Employee</div>
          <div>Contact Info</div>
          <div>Role & Dept</div>
          <div>Status</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {filteredEmployees.length === 0 ? (
          <div className="text-center p-12 text-slate-400 font-bold bg-white rounded-3xl mt-4 border border-slate-100">
            No employees found.
          </div>
        ) : (
          filteredEmployees.map(emp => (
            <div key={emp.id} className="emp-row">
              <div className="cell-user">
                <div className="avatar">{getInitials(emp.fullName)}</div>
                <div>
                  <div className="user-name">{emp.fullName}</div>
                  <div className="user-id">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-xs">{emp.employeeId}</span>
                    @{emp.username}
                  </div>
                </div>
              </div>
              
              <div className="cell-contact">
                <div className="contact-item"><Mail size={14} className="text-slate-400"/> {emp.email}</div>
                <div className="contact-item"><Phone size={14} className="text-slate-400"/> {emp.mobile}</div>
              </div>
              
              <div>
                <div className={`role-badge ${
                  emp.role === 'Admin' ? 'role-admin' :
                  emp.role === 'Supervisor' ? 'role-supervisor' :
                  emp.role === 'Security' ? 'role-security' :
                  emp.role === 'Driver' ? 'role-driver' : 'role-employee'
                }`}>
                  {emp.role}
                </div>
                <div className="dept-text flex items-center gap-1">
                  <Briefcase size={12}/> {emp.department}
                </div>
              </div>

              <div>
                {emp.status === 'Active' ? 
                  <span className="status-active"><CheckCircle size={16}/> Active</span> : 
                  <span className="status-inactive"><XCircle size={16}/> Inactive</span>
                }
              </div>

              <div className="action-btns">
                <button onClick={() => resetPassword(emp.id)} className="btn-icon key" title="Reset Password"><Key size={18}/></button>
                <button onClick={() => handleEdit(emp)} className="btn-icon edit" title="Edit Employee"><Edit size={18}/></button>
                <button onClick={() => handleDelete(emp.id)} className="btn-icon delete" title="Delete Employee"><Trash2 size={18}/></button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Enhanced Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">{editingId ? 'Edit Employee Profile' : 'Register New Employee'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-grid">
                <div>
                  <label className="modal-label">Full Name</label>
                  <input required type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="modal-input" placeholder="e.g. Sarah Connor" />
                </div>
                <div>
                  <label className="modal-label">Employee ID</label>
                  <input required type="text" name="employeeId" value={formData.employeeId} onChange={handleChange} className="modal-input" placeholder="e.g. EMP-1042" />
                </div>
                <div>
                  <label className="modal-label">Email Address</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleChange} className="modal-input" placeholder="sarah@polygo.com" />
                </div>
                <div>
                  <label className="modal-label">Mobile Number</label>
                  <input required type="text" name="mobile" value={formData.mobile} onChange={handleChange} className="modal-input" placeholder="+91 9876543210" />
                </div>
                
                <div>
                  <label className="modal-label">System Role</label>
                  <select name="role" value={formData.role} onChange={handleChange} className="modal-select">
                    <option value="Admin">Admin</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Security">Security</option>
                    <option value="Driver">Driver</option>
                    <option value="Employee">Standard Employee</option>
                  </select>
                </div>
                <div>
                  <label className="modal-label">Department</label>
                  <input required type="text" name="department" value={formData.department} onChange={handleChange} className="modal-input" placeholder="e.g. Human Resources" />
                </div>

                <div>
                  <label className="modal-label">Username</label>
                  <input required type="text" name="username" value={formData.username} onChange={handleChange} className="modal-input" placeholder="sarah.c" />
                </div>
                {!editingId && (
                  <div>
                    <label className="modal-label">Initial Password</label>
                    <input required type="password" name="password" value={formData.password} onChange={handleChange} className="modal-input" placeholder="Enter secure password" />
                  </div>
                )}

                <div>
                  <label className="modal-label">Account Status</label>
                  <select name="status" value={formData.status} onChange={handleChange} className="modal-select">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="modal-label">Joining Date</label>
                  <input required type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} className="modal-input" />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">Cancel</button>
                <button type="submit" className="btn-save">
                  {editingId ? 'Update Profile' : 'Register Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
