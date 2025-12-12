import React, { useState, useEffect } from 'react';
import { patientsAPI } from '../services/api';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [formData, setFormData] = useState({
    patient_code: '',
    fullname: '',
    date_of_birth: '',
    gender: 'male',
    phone: '',
    address: '',
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const response = await patientsAPI.getAll({ search: searchTerm });
      setPatients(response.data.patients || []);
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadPatients();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPatient) {
        await patientsAPI.update(editingPatient.id, formData);
      } else {
        await patientsAPI.create(formData);
      }
      setShowModal(false);
      setEditingPatient(null);
      resetForm();
      loadPatients();
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setFormData({
      patient_code: patient.patient_code,
      fullname: patient.fullname,
      date_of_birth: patient.date_of_birth,
      gender: patient.gender,
      phone: patient.phone || '',
      address: patient.address || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa bệnh nhân này?')) {
      try {
        await patientsAPI.delete(id);
        loadPatients();
      } catch (error) {
        alert('Có lỗi xảy ra khi xóa');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      patient_code: '',
      fullname: '',
      date_of_birth: '',
      gender: 'male',
      phone: '',
      address: '',
    });
  };

  const openAddModal = () => {
    setEditingPatient(null);
    resetForm();
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-center pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-extrabold text-gray-900">👥 Quản lý Bệnh nhân</h1>
        <button
          onClick={openAddModal}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg shadow-md hover:bg-indigo-700 transition duration-150 font-medium flex items-center"
        >
          <span>➕ Thêm bệnh nhân</span>
        </button>
      </div>

      <div className="bg-white shadow-xl rounded-xl">
        <div className="p-6">
          <form onSubmit={handleSearch} className="flex gap-4 mb-6">
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, mã bệnh nhân, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
            />
            <button
              type="submit"
              className="bg-gray-600 text-white px-5 py-2.5 rounded-lg hover:bg-gray-700 transition duration-150 font-medium"
            >
              🔍 Tìm kiếm
            </button>
          </form>

          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-indigo-50">
                <tr>
                  {['Mã BN', 'Họ tên', 'Ngày sinh', 'Giới tính', 'Điện thoại', 'Thao tác'].map(header => (
                    <th key={header} className="px-6 py-3 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50 transition duration-100">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">
                      {patient.patient_code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      {patient.fullname}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {patient.date_of_birth}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        patient.gender === 'male' ? 'bg-blue-100 text-blue-800' : 
                        patient.gender === 'female' ? 'bg-pink-100 text-pink-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {patient.gender === 'male' ? 'Nam' : patient.gender === 'female' ? 'Nữ' : 'Khác'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {patient.phone || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEdit(patient)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                      >
                        ✏️ Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(patient.id)}
                        className="text-red-600 hover:text-red-900 transition duration-150"
                      >
                        🗑️ Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {patients.length === 0 && (
            <p className="text-center py-6 text-gray-500 italic">Không tìm thấy bệnh nhân nào.</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all">
            <div className="p-6">
              <h3 className="text-2xl font-bold text-indigo-700 mb-6 border-b pb-2">
                {editingPatient ? 'Sửa thông tin Bệnh nhân' : 'Thêm Bệnh nhân mới'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Các trường Input giữ nguyên, chỉ cải thiện style chung */}
                {Object.keys(formData).map((key) => {
                  const labelMap = {
                    patient_code: 'Mã bệnh nhân', fullname: 'Họ tên', date_of_birth: 'Ngày sinh',
                    gender: 'Giới tính', phone: 'Điện thoại', address: 'Địa chỉ'
                  };
                  return (
                    <div key={key}>
                      <label className="block text-sm font-medium text-gray-700">{labelMap[key]}</label>
                      {key === 'gender' ? (
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData({...formData, gender: e.target.value})}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                          <option value="male">Nam</option>
                          <option value="female">Nữ</option>
                          <option value="other">Khác</option>
                        </select>
                      ) : key === 'address' ? (
                        <textarea
                          value={formData.address}
                          onChange={(e) => setFormData({...formData, address: e.target.value})}
                          rows={2}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      ) : (
                        <input
                          type={key === 'date_of_birth' ? 'date' : key === 'phone' ? 'tel' : 'text'}
                          required={key !== 'phone' && key !== 'address'}
                          value={formData[key]}
                          onChange={(e) => setFormData({...formData, [key]: e.target.value})}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      )}
                    </div>
                  );
                })}

                <div className="pt-4 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-100 transition duration-150"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                  >
                    {editingPatient ? 'Cập nhật' : '➕ Thêm'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;