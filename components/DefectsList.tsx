import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Filter, Search, MoreHorizontal } from 'lucide-react';
import { Defect } from '../types';

const DefectsList: React.FC = () => {
  const [defects] = useState<Defect[]>([
    { id: 'D-001', description: 'Nứt chân chim tường trục A-4', location: 'Tầng 5', severity: 'Medium', status: 'Open', dateReported: '2024-10-14', assignee: 'Đội trát tường' },
    { id: 'D-002', description: 'Thấm nước sàn vệ sinh Master', location: 'Tầng 3 - Căn 05', severity: 'Critical', status: 'In Progress', dateReported: '2024-10-12', assignee: 'Đội chống thấm' },
    { id: 'D-003', description: 'Thiếu thép đai cột C2', location: 'Tầng 12', severity: 'High', status: 'Resolved', dateReported: '2024-10-10', assignee: 'Đội cốt thép' },
  ]);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Danh Sách Lỗi & NCR</h2>
           <p className="text-slate-500">Quản lý chất lượng và khắc phục sự cố</p>
        </div>
        <div className="flex gap-3">
            <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"/>
                <input type="text" placeholder="Tìm kiếm lỗi..." className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 w-64"/>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700">
                <Filter className="w-4 h-4"/> Lọc
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-sm">
                <AlertTriangle className="w-4 h-4"/> Báo Lỗi Mới
            </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500">Tổng số lỗi</p>
                <p className="text-2xl font-bold text-slate-800">24</p>
            </div>
            <div className="p-2 bg-slate-100 rounded-lg"><AlertTriangle className="w-5 h-5 text-slate-600"/></div>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500">Nghiêm trọng</p>
                <p className="text-2xl font-bold text-rose-600">3</p>
            </div>
            <div className="p-2 bg-rose-100 rounded-lg"><AlertTriangle className="w-5 h-5 text-rose-600"/></div>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500">Đang xử lý</p>
                <p className="text-2xl font-bold text-blue-600">8</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg"><Clock className="w-5 h-5 text-blue-600"/></div>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500">Đã xong</p>
                <p className="text-2xl font-bold text-emerald-600">13</p>
            </div>
            <div className="p-2 bg-emerald-100 rounded-lg"><CheckCircle className="w-5 h-5 text-emerald-600"/></div>
         </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    <th className="p-4 font-semibold text-slate-600 text-sm">ID</th>
                    <th className="p-4 font-semibold text-slate-600 text-sm">Mô Tả Lỗi</th>
                    <th className="p-4 font-semibold text-slate-600 text-sm">Vị Trí</th>
                    <th className="p-4 font-semibold text-slate-600 text-sm">Mức Độ</th>
                    <th className="p-4 font-semibold text-slate-600 text-sm">Đơn Vị Xử Lý</th>
                    <th className="p-4 font-semibold text-slate-600 text-sm">Ngày Báo</th>
                    <th className="p-4 font-semibold text-slate-600 text-sm text-center">Trạng Thái</th>
                    <th className="p-4 text-right"></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {defects.map(defect => (
                    <tr key={defect.id} className="hover:bg-slate-50 group">
                        <td className="p-4 text-sm font-mono text-slate-500">{defect.id}</td>
                        <td className="p-4">
                            <p className="font-medium text-slate-900">{defect.description}</p>
                        </td>
                        <td className="p-4 text-sm text-slate-600">{defect.location}</td>
                        <td className="p-4">
                            <span className={`text-xs px-2 py-1 rounded border ${
                                defect.severity === 'Critical' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                defect.severity === 'High' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                defect.severity === 'Medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                'bg-slate-50 text-slate-700 border-slate-200'
                            }`}>
                                {defect.severity}
                            </span>
                        </td>
                        <td className="p-4 text-sm text-slate-600">{defect.assignee}</td>
                        <td className="p-4 text-sm text-slate-500">{defect.dateReported}</td>
                        <td className="p-4 text-center">
                             <StatusBadge status={defect.status} />
                        </td>
                        <td className="p-4 text-right">
                            <button className="text-slate-400 hover:text-blue-600 p-1">
                                <MoreHorizontal className="w-5 h-5"/>
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: Defect['status'] }) => {
    const styles = {
        'Open': 'bg-red-100 text-red-700',
        'In Progress': 'bg-blue-100 text-blue-700',
        'Resolved': 'bg-emerald-100 text-emerald-700',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
            {status === 'Open' ? 'Mới' : status === 'In Progress' ? 'Đang sửa' : 'Đã xong'}
        </span>
    );
};

export default DefectsList;