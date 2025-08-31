// frontend/src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/dashboard.css';

const API = 'https://ncc-backend-m5km.onrender.com';
const getToken = () => localStorage.getItem('token');

export default function Dashboard() {
  const [lists, setLists] = useState([]);
  const [selectedList, setSelectedList] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [gender, setGender] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');
  const [year, setYear] = useState('');
  const [marksPhysical, setMarksPhysical] = useState('');
  const [marksGD, setMarksGD] = useState('');
  const [marksInterview, setMarksInterview] = useState('');
  const [q, setQ] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingApplicant, setEditingApplicant] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editContactNumber, setEditContactNumber] = useState('');
  const [editGender, setEditGender] = useState('');
  const [editCollege, setEditCollege] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editMarksPhysical, setEditMarksPhysical] = useState('');
  const [editMarksGD, setEditMarksGD] = useState('');
  const [editMarksInterview, setEditMarksInterview] = useState('');

  // Redirect to login if token missing
  useEffect(() => {
    if (!getToken()) {
      window.location.href = '/login';
    }
  }, []);

  useEffect(() => { fetchLists(); }, []);
  useEffect(() => { if (selectedList) search(); }, [selectedList]);

  async function fetchLists() {
    try {
      const res = await axios.get(`${API}/api/applicants/lists`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const arr = Array.isArray(res.data) ? res.data : [];
      setLists(arr);
      setSelectedList(prev => prev || (arr.length ? arr[0].name : ''));
    } catch (e) {
      console.error(e);
      alert('Fetch lists failed: ' + (e.response?.data?.message || e.message));
    }
  }

  async function addApplicant() {
    if (!selectedList) return alert('Select a list first.');
    if (!name || !code) return alert('Enter name and unique code.');
    try {
      await axios.post(
        `${API}/api/applicants`,
        {
          name: name.trim(),
          uniqueCode: code.trim(),
          listName: selectedList.trim(),
          contactNumber: contactNumber.trim(),
          gender: gender ? gender.trim().charAt(0).toUpperCase() + gender.trim().slice(1).toLowerCase() : '',
          college: college.trim(),
          branch: branch.trim(),
          year: year ? Number(year) : undefined,
          marks: {
            Physical: marksPhysical ? Number(marksPhysical) : 0,
            GD: marksGD ? Number(marksGD) : 0,
            Interview: marksInterview ? Number(marksInterview) : 0
          }
        },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      // reset fields
      setName('');
      setCode('');
      setContactNumber('');
      setGender('');
      setCollege('');
      setBranch('');
      setYear('');
      setMarksPhysical('');
      setMarksGD('');
      setMarksInterview('');
      await search();
    } catch (e) {
      console.error(e.response?.data || e.message);
      alert('Add failed: ' + (e.response?.data?.message || e.message));
    }
  }

  async function search() {
    if (!selectedList) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${API}/api/applicants/search?q=${encodeURIComponent(q)}&listName=${encodeURIComponent(selectedList)}`,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      setApplicants(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      alert('Search failed: ' + (e.response?.data?.message || e.message));
    } finally {
      setLoading(false);
    }
  }

  async function promote(id) {
    try {
      await axios.put(
        `${API}/api/applicants/${id}/promote`,
        {},
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      await search();
    } catch (e) {
      alert('Promote failed: ' + (e.response?.data?.message || e.message));
    }
  }

  async function deleteApplicant(id) {
    if (!window.confirm('Delete this applicant?')) return;
    try {
      await axios.delete(`${API}/api/applicants/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      await search();
    } catch (e) {
      alert('Delete failed: ' + (e.response?.data?.message || e.message));
    }
  }

  // Secure CSV export with Authorization header
  async function exportCsv() {
    if (!selectedList) return alert('Select a list first.');
    try {
      const res = await axios.get(
        `${API}/api/applicants/export?listName=${encodeURIComponent(selectedList)}`,
        {
          headers: { Authorization: `Bearer ${getToken()}` },
          responseType: 'blob'
        }
      );
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applicants_${selectedList}_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert('Export failed: ' + (e.response?.data?.message || e.message));
    }
  }

  // Helper function to determine which marks fields to show based on selected list
  const getVisibleMarksFields = () => {
    if (!selectedList) return [];
    
    switch(selectedList) {
      case 'Physical':
        return ['Physical'];
      case 'GD':
        return ['GD'];
      case 'Interview':
        return ['Interview'];
      case 'Final Merit':
        return ['Physical', 'GD', 'Interview'];
      default:
        return [];
    }
  };

  // Start editing an applicant
  const startEdit = (applicant) => {
    setEditingApplicant(applicant);
    setEditName(applicant.name);
    setEditCode(applicant.uniqueCode);
    setEditContactNumber(applicant.contactNumber || '');
    setEditGender(applicant.gender || '');
    setEditCollege(applicant.college || '');
    setEditBranch(applicant.branch || '');
    setEditYear(applicant.year || '');
    setEditMarksPhysical(applicant.marks?.Physical || '');
    setEditMarksGD(applicant.marks?.GD || '');
    setEditMarksInterview(applicant.marks?.Interview || '');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingApplicant(null);
    resetEditFields();
  };

  // Reset edit fields
  const resetEditFields = () => {
    setEditName('');
    setEditCode('');
    setEditContactNumber('');
    setEditGender('');
    setEditCollege('');
    setEditBranch('');
    setEditYear('');
    setEditMarksPhysical('');
    setEditMarksGD('');
    setEditMarksInterview('');
  };

  // Update applicant
  async function updateApplicant() {
    if (!editingApplicant) return;
    
    try {
      const updateData = {
        name: editName.trim(),
        uniqueCode: editCode.trim(),
        contactNumber: editContactNumber.trim(),
        gender: editGender ? editGender.trim().charAt(0).toUpperCase() + editGender.trim().slice(1).toLowerCase() : '',
        college: editCollege.trim(),
        branch: editBranch.trim(),
        year: editYear ? Number(editYear) : undefined,
        marks: {}
      };

      // Only include marks that are relevant to the current list
      const visibleMarks = getVisibleMarksFields();
      if (visibleMarks.includes('Physical') && editMarksPhysical !== '') {
        updateData.marks.Physical = Number(editMarksPhysical);
      }
      if (visibleMarks.includes('GD') && editMarksGD !== '') {
        updateData.marks.GD = Number(editMarksGD);
      }
      if (visibleMarks.includes('Interview') && editMarksInterview !== '') {
        updateData.marks.Interview = Number(editMarksInterview);
      }

      await axios.put(
        `${API}/api/applicants/${editingApplicant._id}`,
        updateData,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );

      setEditingApplicant(null);
      resetEditFields();
      await search();
      alert('Applicant updated successfully!');
    } catch (e) {
      console.error(e.response?.data || e.message);
      alert('Update failed: ' + (e.response?.data?.message || e.message));
    }
  }

  function logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }

  return (
    <div className="container">
      <h1>NCC Recruitment — Admin</h1>

      <div className="card">
        <h3>Lists</h3>
        {lists.length === 0 && <p>No lists found.</p>}
        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <select value={selectedList} onChange={e => setSelectedList(e.target.value)}>
            {lists.map(l => (
              <option key={l.name} value={l.name}>
                {l.name} {Array.isArray(l.rounds) ? `(${l.rounds.length} rounds)` : ''}
              </option>
            ))}
          </select>
          <button onClick={exportCsv}>Export CSV</button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="card">
        <h3>Add Applicant {selectedList ? `to ${selectedList}` : ''}</h3>
        <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
          <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input placeholder="Unique Code" value={code} onChange={e => setCode(e.target.value)} />
          <input placeholder="Contact Number" value={contactNumber} onChange={e => setContactNumber(e.target.value)} />
          
          <select value={gender} onChange={e => setGender(e.target.value)}>
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          
          <select value={college} onChange={e => setCollege(e.target.value)}>
            <option value="">Select College</option>
            <option value="GGITS">GGITS</option>
            <option value="GGCT">GGCT</option>
            <option value="GGCE">GGCE</option>
          </select>
          
          <input placeholder="Branch" value={branch} onChange={e => setBranch(e.target.value)} />
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label>
              <input 
                type="radio" 
                name="year" 
                value="1" 
                checked={year === "1"} 
                onChange={e => setYear(e.target.value)} 
              />
              1st Year
            </label>
            <label>
              <input 
                type="radio" 
                name="year" 
                value="2" 
                checked={year === "2"} 
                onChange={e => setYear(e.target.value)} 
              />
              2nd Year
            </label>
          </div>
          
          {/* Conditionally show marks fields based on selected list */}
          {getVisibleMarksFields().includes('Physical') && (
            <input placeholder="Physical Marks" value={marksPhysical} onChange={e => setMarksPhysical(e.target.value)} type="number" min="0" max="100" />
          )}
          {getVisibleMarksFields().includes('GD') && (
            <input placeholder="GD Marks" value={marksGD} onChange={e => setMarksGD(e.target.value)} type="number" min="0" max="100" />
          )}
          {getVisibleMarksFields().includes('Interview') && (
            <input placeholder="Interview Marks" value={marksInterview} onChange={e => setMarksInterview(e.target.value)} type="number" min="0" max="100" />
          )}
          
          <button onClick={addApplicant}>Add</button>
        </div>
      </div>

      <div className="card">
        <h3>Search / Manage</h3>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <input placeholder="Search name, code or college" value={q} onChange={e => setQ(e.target.value)} />
          <button onClick={search}>Search</button>
        </div>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <ul style={{ marginTop:12 }}>
            {applicants.map(a => (
              <li key={a._id} style={{ marginBottom: 12 }}>
                <b>{a.name}</b> ({a.uniqueCode}) — {a.contactNumber}, {a.gender}, {a.college}, {a.branch}, {a.year}
                {a.marks && (
                  <div>
                    Marks: Physical: {a.marks.Physical || 0}, GD: {a.marks.GD || 0}, Interview: {a.marks.Interview || 0}
                  </div>
                )}
                <div>
                  <button onClick={() => startEdit(a)}>Edit</button>
                  <button onClick={() => promote(a._id)}>Promote</button>
                  <button onClick={() => deleteApplicant(a._id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Edit Applicant Modal */}
      {editingApplicant && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Edit Applicant</h3>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom: '16px' }}>
              <input placeholder="Name" value={editName} onChange={e => setEditName(e.target.value)} />
              <input placeholder="Unique Code" value={editCode} onChange={e => setEditCode(e.target.value)} />
              <input placeholder="Contact Number" value={editContactNumber} onChange={e => setEditContactNumber(e.target.value)} />
              
              <select value={editGender} onChange={e => setEditGender(e.target.value)}>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              
              <select value={editCollege} onChange={e => setEditCollege(e.target.value)}>
                <option value="">Select College</option>
                <option value="GGITS">GGITS</option>
                <option value="GGCT">GGCT</option>
                <option value="GGCE">GGCE</option>
              </select>
              
              <input placeholder="Branch" value={editBranch} onChange={e => setEditBranch(e.target.value)} />
              
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <label>
                  <input 
                    type="radio" 
                    name="editYear" 
                    value="1" 
                    checked={editYear === "1"} 
                    onChange={e => setEditYear(e.target.value)} 
                  />
                  1st Year
                </label>
                <label>
                  <input 
                    type="radio" 
                    name="editYear" 
                    value="2" 
                    checked={editYear === "2"} 
                    onChange={e => setEditYear(e.target.value)} 
                  />
                  2nd Year
                </label>
              </div>
              
              {/* Conditionally show marks fields based on selected list */}
              {getVisibleMarksFields().includes('Physical') && (
                <input placeholder="Physical Marks" value={editMarksPhysical} onChange={e => setEditMarksPhysical(e.target.value)} type="number" min="0" max="100" />
              )}
              {getVisibleMarksFields().includes('GD') && (
                <input placeholder="GD Marks" value={editMarksGD} onChange={e => setEditMarksGD(e.target.value)} type="number" min="0" max="100" />
              )}
              {getVisibleMarksFields().includes('Interview') && (
                <input placeholder="Interview Marks" value={editMarksInterview} onChange={e => setEditMarksInterview(e.target.value)} type="number" min="0" max="100" />
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={updateApplicant}>Update</button>
              <button onClick={cancelEdit}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="footer">&copy; 2025 Ayush Tiwari. All Rights Reserved. </div>
    </div>
  );
}
