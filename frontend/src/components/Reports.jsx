import React, { useState } from 'react';
import { reportsAPI } from '../services/api';
// Giả sử bạn đang sử dụng Heroicons hoặc font icons
// import { DownloadIcon, UserGroupIcon, ClipboardListIcon, CalendarIcon } from '@heroicons/react/solid'; 

const Reports = () => {
  const [loading, setLoading] = useState(false);

  const handleExport = async (type) => {
    setLoading(true);
    try {
      const response = await reportsAPI.exportReport(type);
      // Cải thiện cách tạo tên file
      const fileName = type === 'patients' ? 'danh_sach_benh_nhan' : 'danh_sach_benh_an';
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${fileName}_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Có lỗi xảy ra khi xuất báo cáo');
    } finally {
      setLoading(false);
    }
  };

  // Dữ liệu giả định cho Thống kê (chưa kết nối API)
  const stats = [
    { id: 1, name: 'Bệnh nhân mới (tháng này)', stat: '24', icon: '👤', color: 'blue', desc: 'So với tháng trước: +12%' },
    { id: 2, name: 'Bệnh án đang điều trị', stat: '85', icon: '🩺', color: 'green', desc: 'Bệnh án hoạt động' },
    { id: 3, name: 'Tổng số Bác sĩ', stat: '15', icon: '👨‍⚕️', color: 'indigo', desc: 'Đội ngũ chuyên nghiệp' },
  ];

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-center pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-extrabold text-gray-900">📊 Báo cáo & Thống kê</h1>
      </div>

      {/* THỐNG KÊ TỔNG QUAN (Stats Grid) */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Thống kê Tổng quan</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((item) => (
            <div 
              key={item.id} 
              className={`bg-white overflow-hidden shadow-lg rounded-xl transition duration-300 hover:shadow-2xl border-t-4 border-${item.color}-500`}
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 bg-${item.color}-100 text-${item.color}-700 rounded-full p-3`}>
                    <span className="text-xl">{item.icon}</span>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {item.name}
                      </dt>
                      <dd>
                        <div className="text-3xl font-extrabold text-gray-900">
                          {item.stat}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm text-gray-600">
                  {item.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* EXPORT VÀ BÁO CÁO ĐỊNH KỲ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Xuất báo cáo */}
          <div className="bg-white shadow-xl rounded-xl p-8 border border-gray-100">
            <h2 className="text-xl font-semibold text-indigo-700 mb-6 flex items-center">
              ⬇️ Xuất Dữ liệu (CSV)
            </h2>
            <div className="space-y-4">
              <button
                onClick={() => handleExport('patients')}
                disabled={loading}
                className="w-full bg-indigo-600 text-white font-medium px-4 py-3 rounded-lg shadow-md hover:bg-indigo-700 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                ) : (
                  <span className="mr-2 text-xl">👥</span>
                )}
                Xuất Danh sách Bệnh nhân
              </button>

              <button
                onClick={() => handleExport('medical-records')}
                disabled={loading}
                className="w-full bg-green-600 text-white font-medium px-4 py-3 rounded-lg shadow-md hover:bg-green-700 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                ) : (
                  <span className="mr-2 text-xl">📋</span>
                )}
                Xuất Danh sách Bệnh án
              </button>
            </div>
          </div>

          {/* Báo cáo định kỳ */}
          <div className="bg-white shadow-xl rounded-xl p-8 border border-gray-100">
            <h2 className="text-xl font-semibold text-indigo-700 mb-6 flex items-center">
              📅 Báo cáo Định kỳ (PDF)
            </h2>
            <div className="space-y-4">
              {['Hàng ngày', 'Hàng tuần', 'Hàng tháng'].map((period, index) => (
                <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition duration-150">
                  <div>
                    <h3 className="font-bold text-gray-900">{period}</h3>
                    <p className="text-sm text-gray-600">Tổng hợp dữ liệu theo {period.toLowerCase().replace('hàng ', '')}</p>
                  </div>
                  <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition duration-150">
                    Tạo báo cáo →
                  </button>
                </div>
              ))}
            </div>
          </div>
      </div>
    </div>
  );
};

export default Reports;