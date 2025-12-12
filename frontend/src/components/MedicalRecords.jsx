import React, { useState, useEffect } from 'react';
import { medicalRecordsAPI, patientsAPI } from '../services/api';

const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    record_code: '',
    patient_id: '',
    doctor_id: '1', // Default doctor ID
    admission_date: '',
    diagnosis: '',
    symptoms: '',
    medical_history: '',
    treatment: '',
    prescription: '',
    status: 'active',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [recordsRes, patientsRes] = await Promise.all([
        medicalRecordsAPI.getAll(),
        patientsAPI.getAll()
      ]);
      setRecords(recordsRes.data.records || []);
      setPatients(patientsRes.data.patients || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await medicalRecordsAPI.update(editingRecord.id, formData);
      } else {
        await medicalRecordsAPI.create(formData);
      }
      setShowModal(false);
      setEditingRecord(null);
      resetForm();
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormData({
      record_code: record.record_code,
      patient_id: record.patient_id,
      doctor_id: record.doctor_id,
      admission_date: record.admission_date,
      diagnosis: record.diagnosis,
      symptoms: record.symptoms || '',
      medical_history: record.medical_history || '',
      treatment: record.treatment || '',
      prescription: record.prescription || '',
      status: record.status,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa bệnh án này?')) {
      try {
        await medicalRecordsAPI.delete(id);
        loadData();
      } catch (error) {
        alert('Có lỗi xảy ra khi xóa');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      record_code: '',
      patient_id: '',
      doctor_id: '1',
      admission_date: '',
      diagnosis: '',
      symptoms: '',
      medical_history: '',
      treatment: '',
      prescription: '',
      status: 'active',
    });
  };

  const openAddModal = () => {
    setEditingRecord(null);
    resetForm();
    setShowModal(true);
  };

  const getPatientName = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? patient.fullname : 'N/A';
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
        <h1 className="text-3xl font-extrabold text-gray-900">📋 Quản lý Bệnh án</h1>
        <button
          onClick={openAddModal}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg shadow-md hover:bg-indigo-700 transition duration-150 font-medium flex items-center"
        >
          <span>➕ Thêm bệnh án</span>
        </button>
      </div>

      <div className="bg-white shadow-xl rounded-xl">
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-indigo-50">
              <tr>
                {['Mã BA', 'Bệnh nhân', 'Chẩn đoán', 'Trạng thái', 'Ngày nhập viện', 'Thao tác'].map(header => (
                  <th key={header} className="px-6 py-3 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50 transition duration-100">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">
                    {record.record_code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                    {getPatientName(record.patient_id)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">
                    {record.diagnosis}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                      record.status === 'active'
                        ? 'bg-green-100 text-green-800' // Đang điều trị: Xanh lá
                        : record.status === 'discharged'
                        ? 'bg-blue-100 text-blue-800' // Đã xuất viện: Xanh dương
                        : 'bg-yellow-100 text-yellow-800' // Chuyển viện: Vàng
                    }`}>
                      {record.status === 'active' ? 'Đang điều trị' :
                       record.status === 'discharged' ? 'Đã xuất viện' : 'Chuyển viện'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.admission_date ? record.admission_date.split('T')[0] : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleEdit(record)}
                      className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(record.id)}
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
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-y-auto max-h-[90vh] transform transition-all">
            <div className="p-8">
              <h3 className="text-2xl font-bold text-indigo-700 mb-6 border-b pb-2">
                {editingRecord ? 'Sửa thông tin Bệnh án' : 'Thêm Bệnh án mới'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Cột 1: Thông tin cơ bản */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-1">Thông tin cơ bản</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Mã bệnh án</label>
                      <input type="text" required value={formData.record_code} onChange={(e) => setFormData({...formData, record_code: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Bệnh nhân</label>
                      <select required value={formData.patient_id} onChange={(e) => setFormData({...formData, patient_id: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                        <option value="">Chọn bệnh nhân</option>
                        {patients.map(patient => (<option key={patient.id} value={patient.id}>{patient.patient_code} - {patient.fullname}</option>))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ngày nhập viện</label>
                      <input type="datetime-local" required value={formData.admission_date} onChange={(e) => setFormData({...formData, admission_date: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
                      <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                        <option value="active">Đang điều trị</option>
                        <option value="discharged">Đã xuất viện</option>
                        <option value="transferred">Chuyển viện</option>
                      </select>
                    </div>
                  </div>

                  {/* Cột 2: Chi tiết y tế */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-1">Chi tiết Y tế</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Chẩn đoán (Bắt buộc)</label>
                      <textarea required rows={3} value={formData.diagnosis} onChange={(e) => setFormData({...formData, diagnosis: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Triệu chứng</label>
                      <textarea rows={2} value={formData.symptoms} onChange={(e) => setFormData({...formData, symptoms: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Điều trị</label>
                      <textarea rows={3} value={formData.treatment} onChange={(e) => setFormData({...formData, treatment: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                  </div>
                </div>
                
                {/* Phần chung: Đơn thuốc và Tiền sử bệnh */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Đơn thuốc</label>
                    <textarea rows={3} value={formData.prescription} onChange={(e) => setFormData({...formData, prescription: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tiền sử bệnh</label>
                    <textarea rows={2} value={formData.medical_history} onChange={(e) => setFormData({...formData, medical_history: e.target.value})} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                  </div>
                </div>

                <div className="pt-4 flex justify-end space-x-3 border-t">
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
                    {editingRecord ? 'Cập nhật' : '➕ Thêm'}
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

export default MedicalRecords;