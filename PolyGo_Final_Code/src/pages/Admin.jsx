import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, UserPlus, Edit, Trash2, Key, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Admin() {
  const { token } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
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

  return (
    <div className="animate-fade-in flex-col gap-6 flex pb-12">
      <div className="flex justify-between items-center bg-slate-900 p-8 rounded-3xl text-white shadow-xl">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3"><Shield className="text-blue-400"/> Super Admin Panel</h1>
          <p className="text-slate-300">Manage organizational access and employee directory.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({ fullName: '', employeeId: '', mobile: '', email: '', department: '', role: 'Employee', username: '', password: '', joiningDate: new Date().toISOString().split('T')[0], status: 'Active' });
            setShowModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"
        >
          <UserPlus size={20} /> Add Employee
        </button>
      </div>

      <div className="glass-panel p-6 shadow-md border border-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                <th className="p-4">Employee</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Role & Dept</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {employees.map(emp => (
                <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-slate-800">{emp.fullName}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{emp.employeeId}</div>
                    <div className="text-xs text-slate-400 mt-0.5">@{emp.username}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-slate-700">{emp.email}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{emp.mobile}</div>
                  </td>
                  <td className="p-4">
                    <div className={`inline-block px-2 py-1 rounded text-xs font-bold mb-1 ${
                      emp.role === 'Admin' ? 'bg-red-100 text-red-700' :
                      emp.role === 'Supervisor' ? 'bg-indigo-100 text-indigo-700' :
                      emp.role === 'Security' ? 'bg-amber-100 text-amber-700' :
                      emp.role === 'Driver' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {emp.role}
                    </div>
                    <div className="text-slate-500 text-xs">{emp.department}</div>
                  </td>
                  <td className="p-4">
                    {emp.status === 'Active' ? 
                      <span className="flex items-center gap-1 text-emerald-600 font-bold"><CheckCircle size={14}/> Active</span> : 
                      <span className="flex items-center gap-1 text-slate-400 font-bold"><XCircle size={14}/> Inactive</span>
                    }
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => resetPassword(emp.id)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded" title="Reset Password"><Key size={16}/></button>
                      <button onClick={() => handleEdit(emp)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="Edit"><Edit size={16}/></button>
                      <button onClick={() => handleDelete(emp.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan="5" className="p-8 text-center text-slate-400">No employees found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6 border-b border-slate-100 pb-4">{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Full Name</label>
                <input required type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Employee ID</label>
                <input required type="text" name="employeeId" value={formData.employeeId} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Email</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Mobile</label>
                <input required type="text" name="mobile" value={formData.mobile} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>
              
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">System Role</label>
                <select name="role" value={formData.role} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none bg-white">
                  <option value="Admin">Admin</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Security">Security</option>
                  <option value="Driver">Driver</option>
                  <option value="Employee">Standard Employee</option>
                </select>
              </div>
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Department</label>
                <input required type="text" name="department" value={formData.department} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>

              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Username</label>
                <input required type="text" name="username" value={formData.username} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>
              {!editingId && (
                <div className="form-group mb-0">
                  <label className="text-sm font-bold text-slate-700 mb-1 block">Initial Password</label>
                  <input required type="password" name="password" value={formData.password} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
                </div>
              )}

              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none bg-white">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="form-group mb-0">
                <label className="text-sm font-bold text-slate-700 mb-1 block">Joining Date</label>
                <input required type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:border-blue-500 outline-none" />
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-6 border-t border-slate-100 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">Cancel</button>
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-xl font-bold shadow-md transition-all">
                  {editingId ? 'Update Employee' : 'Save Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
