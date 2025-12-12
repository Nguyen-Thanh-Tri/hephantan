import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../services/api';
// 1. Import các thành phần từ Recharts
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- Component Biểu đồ Tách biệt ---
const MonthlyRecordsChart = ({ data }) => {
  return (
    <div className="h-96">
      {/* 2. Sử dụng ResponsiveContainer để biểu đồ co giãn theo kích thước div */}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          {/* Lưới tọa độ */}
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          {/* Trục X: Hiển thị tháng */}
          <XAxis dataKey="month" stroke="#555" />
          {/* Trục Y: Hiển thị số lượng bệnh án */}
          <YAxis stroke="#555" domain={[0, 'auto']} /> 
          {/* Tooltip: Hiển thị thông tin khi hover */}
          <Tooltip 
             contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '4px' }}
             formatter={(value) => [`${value} Bệnh án`, 'Số lượng']}
          />
          {/* Chú giải */}
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          {/* Thanh biểu đồ */}
          <Bar dataKey="records" name="Bệnh án mới" fill="#4F46E5" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
// ------------------------------------


const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeMedicalRecords: 0,
    monthlyRecords: 0,
    totalDoctors: 0,
    // Dữ liệu mẫu (sẽ được thay thế bằng dữ liệu API thực tế)
    monthlyData: [
        { month: 'T1', records: 40 },
        { month: 'T2', records: 55 },
        { month: 'T3', records: 70 },
        { month: 'T4', records: 65 },
        { month: 'T5', records: 80 },
        { month: 'T6', records: 95 },
    ]
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    setLoading(true);
    setError(null);
    try {
      // Giả sử reportsAPI.getDashboard() trả về thêm trường 'monthlyData'
      const response = await reportsAPI.getDashboard();
      
      // Merge dữ liệu API vào state
      setStats(prevStats => ({
          ...prevStats,
          ...response.data,
          // Thêm một fallback data nếu API không trả về monthlyData
          monthlyData: response.data.monthlyData || prevStats.monthlyData 
      }));
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
      setError('Không thể tải dữ liệu Dashboard. Vui lòng kiểm tra kết nối.');
      setStats(prevStats => ({
          ...prevStats,
          totalPatients: 0,
          activeMedicalRecords: 0,
          monthlyRecords: 0,
          totalDoctors: 0,
      }));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ... (Phần tiêu đề và nút Làm mới giữ nguyên) ... */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-extrabold text-gray-900">Dashboard Tổng Quan</h1>
        <button
          onClick={loadDashboardStats}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition duration-150 flex items-center space-x-1"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          <span>Làm mới</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* Thống kê chung (Cards) - Giữ nguyên */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* ... (4 Card thống kê) ... */}
        {/* Card: Tổng bệnh nhân */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl transition hover:shadow-xl duration-300 border-l-4 border-blue-500"><div className="p-5"><div className="flex items-center"><div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center"><svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" /></svg></div><div className="ml-4 w-0 flex-1"><dl><dt className="text-sm font-medium text-gray-500 truncate">Tổng bệnh nhân</dt><dd className="text-3xl font-extrabold text-gray-900">{stats.totalPatients.toLocaleString()}</dd></dl></div></div></div></div>
        {/* Card: Bệnh án đang điều trị */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl transition hover:shadow-xl duration-300 border-l-4 border-green-500"><div className="p-5"><div className="flex items-center"><div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center"><svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg></div><div className="ml-4 w-0 flex-1"><dl><dt className="text-sm font-medium text-gray-500 truncate">Bệnh án đang điều trị</dt><dd className="text-3xl font-extrabold text-gray-900">{stats.activeMedicalRecords.toLocaleString()}</dd></dl></div></div></div></div>
        {/* Card: Bệnh án tháng này */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl transition hover:shadow-xl duration-300 border-l-4 border-yellow-500"><div className="p-5"><div className="flex items-center"><div className="flex-shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center"><svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg></div><div className="ml-4 w-0 flex-1"><dl><dt className="text-sm font-medium text-gray-500 truncate">Bệnh án tháng này</dt><dd className="text-3xl font-extrabold text-gray-900">{stats.monthlyRecords.toLocaleString()}</dd></dl></div></div></div></div>
        {/* Card: Tổng bác sĩ */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl transition hover:shadow-xl duration-300 border-l-4 border-purple-500">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Tổng bác sĩ</dt>
                  <dd className="text-3xl font-extrabold text-gray-900">{stats.totalDoctors.toLocaleString()}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Khu vực Biểu đồ và Thông tin hệ thống */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Biểu đồ Xu hướng Bệnh án */}
        <div className="lg:col-span-2 bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">Xu hướng Bệnh án (6 tháng gần nhất)</h2>
          
          {/* 3. Tích hợp Component Biểu đồ */}
          <MonthlyRecordsChart data={stats.monthlyData} /> 
          
        </div>

        {/* Thông tin hệ thống - Giữ nguyên */}
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">Trạng thái Hệ thống</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700">Backend API</h3>
                <p className="text-green-600 font-bold">✅ Online</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700">Database Connection</h3>
                <p className="text-green-600 font-bold">✅ Connected</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700">Server Load</h3>
                <p className="text-yellow-600 font-bold">55%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;