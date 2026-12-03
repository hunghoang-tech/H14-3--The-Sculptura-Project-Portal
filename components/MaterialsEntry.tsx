import React, { useState } from 'react';
import { Truck, Plus, FileText, Calendar, Package } from 'lucide-react';
import { MaterialEntry } from '../types';

const MaterialsEntry: React.FC = () => {
  const [entries, setEntries] = useState<MaterialEntry[]>([
    { id: '1', name: 'Thép Pomina D18', quantity: 5000, unit: 'kg', supplier: 'Đại lý Thép Miền Nam', date: '2024-10-15', status: 'Approved' },
    { id: '2', name: 'Xi măng Hà Tiên', quantity: 200, unit: 'bao', supplier: 'VLXD Thành Hưng', date: '2024-10-15', status: 'Pending' },
  ]);

  return (
    <div className="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Input Form */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-8">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Truck className="w-5 h-5 text-blue-600"/> Nhập Liệu
          </h3>
          
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tên vật tư</label>
              <div className="relative">
                <Package className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"/>
                <input type="text" className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="VD: Thép D18..." />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Số lượng</label>
                    <input type="number" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Đơn vị</label>
                    <select className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                        <option>kg</option>
                        <option>m3</option>
                        <option>bao</option>
                        <option>cái</option>
                    </select>
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nhà cung cấp</label>
              <input type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="VD: Công ty A" />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ngày nhập</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400"/>
                    <input type="date" className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
            </div>
            
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Hình ảnh phiếu giao hàng</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 cursor-pointer transition">
                    <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2"/>
                    <span className="text-sm text-slate-500">Kéo thả hoặc click để tải lên</span>
                    <input type="file" className="hidden" />
                </div>
            </div>

            <button type="button" className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Thêm Phiếu Nhập
            </button>
          </form>
        </div>
      </div>

      {/* List */}
      <div className="lg:col-span-2">
         <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                 <h3 className="text-lg font-bold text-slate-800">Lịch Sử Nhập Hàng Gần Đây</h3>
                 <span className="text-sm text-slate-500">Tháng 10/2024</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="p-4 text-xs font-semibold text-slate-600 uppercase">Ngày</th>
                            <th className="p-4 text-xs font-semibold text-slate-600 uppercase">Tên Vật Tư</th>
                            <th className="p-4 text-xs font-semibold text-slate-600 uppercase">NCC</th>
                            <th className="p-4 text-xs font-semibold text-slate-600 uppercase text-right">Số Lượng</th>
                            <th className="p-4 text-xs font-semibold text-slate-600 uppercase text-center">Trạng Thái</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {entries.map((entry) => (
                            <tr key={entry.id} className="hover:bg-slate-50 transition">
                                <td className="p-4 text-slate-600 text-sm">{entry.date}</td>
                                <td className="p-4 font-medium text-slate-900">{entry.name}</td>
                                <td className="p-4 text-slate-500 text-sm">{entry.supplier}</td>
                                <td className="p-4 text-slate-900 font-mono text-right">{entry.quantity} {entry.unit}</td>
                                <td className="p-4 text-center">
                                    <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                                        entry.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                                        entry.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                        'bg-amber-100 text-amber-700'
                                    }`}>
                                        {entry.status === 'Approved' ? 'Đã duyệt' : entry.status === 'Pending' ? 'Chờ duyệt' : 'Từ chối'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
         </div>
      </div>
    </div>
  );
};

export default MaterialsEntry;