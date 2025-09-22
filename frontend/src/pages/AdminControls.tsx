'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FaUsers, 
  FaCog, 
  FaChartBar, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSearch,
  FaShoppingCart,
  FaBox,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import Navigation from '../components/Navigation';

interface Sweet {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  description?: string;
  imageUrl?: string;
}

interface User {
  id: string;
  username: string;
  role: string;
  lastLogin?: string;
}

const AdminControls: React.FC = () => {
  const [activeTab, setActiveTab] = useState('inventory');
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [newSweet, setNewSweet] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    description: '',
    imageUrl: ''
  });
  const [stats, setStats] = useState({
    totalSweets: 0,
    lowStockItems: 0,
    totalValue: 0,
    totalUsers: 0
  });

  const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sweetsRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE}/api/sweets`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        // Mock users data since we don't have a users endpoint yet
        Promise.resolve({ data: [
          { id: '1', username: 'admin', role: 'admin', lastLogin: '2024-01-15' },
          { id: '2', username: 'user1', role: 'user', lastLogin: '2024-01-14' },
          { id: '3', username: 'user2', role: 'user', lastLogin: '2024-01-13' }
        ]})
      ]);

      setSweets(sweetsRes.data);
      setUsers(usersRes.data);
      
      // Calculate stats
      const totalValue = sweetsRes.data.reduce((sum: number, sweet: Sweet) => sum + (sweet.price * sweet.quantity), 0);
      const lowStockItems = sweetsRes.data.filter((sweet: Sweet) => sweet.quantity < 10).length;
      
      setStats({
        totalSweets: sweetsRes.data.length,
        lowStockItems,
        totalValue,
        totalUsers: usersRes.data.length
      });
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddOrUpdateSweet = async () => {
    if (!newSweet.name || !newSweet.category || !newSweet.price || !newSweet.quantity) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const sweetData = {
        name: newSweet.name,
        category: newSweet.category,
        price: parseFloat(newSweet.price),
        quantity: parseInt(newSweet.quantity),
        description: newSweet.description,
        imageUrl: newSweet.imageUrl
      };

      if (editingSweet) {
        await axios.put(`${API_BASE}/api/sweets/${editingSweet.id}`, sweetData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Sweet updated successfully');
      } else {
        await axios.post(`${API_BASE}/api/sweets`, sweetData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Sweet added successfully');
      }

      setShowAddForm(false);
      setNewSweet({ name: '', category: '', price: '', quantity: '', description: '', imageUrl: '' });
      setEditingSweet(null);
      fetchData();
    } catch (error) {
      toast.error('Error saving sweet');
    }
  };

  const handleDeleteSweet = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this sweet?')) {
      try {
        await axios.delete(`${API_BASE}/api/sweets/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Sweet deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Error deleting sweet');
      }
    }
  };

  const handleRestock = async (id: number, quantity: number) => {
    try {
      await axios.post(`${API_BASE}/api/sweets/${id}/restock`, { quantity }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Sweet restocked successfully');
      fetchData();
    } catch (error) {
      toast.error('Error restocking sweet');
    }
  };

  const filteredSweets = sweets.filter(sweet => {
    const matchesSearch = sweet.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter ? sweet.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  const tabs = [
    { id: 'inventory', label: 'Inventory Management', icon: FaBox },
    { id: 'users', label: 'User Management', icon: FaUsers },
    { id: 'analytics', label: 'Analytics', icon: FaChartBar },
    { id: 'settings', label: 'Settings', icon: FaCog }
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gray-200 h-24 rounded-lg"></div>
            ))}
          </div>
          <div className="bg-gray-200 h-96 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isAdmin={true} onLogout={() => {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }} />
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Controls</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-lg shadow-md"
          >
            <div className="flex items-center">
              <FaBox className="text-blue-500 text-2xl mr-4" />
              <div>
                <p className="text-sm text-gray-600">Total Sweets</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalSweets}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-lg shadow-md"
          >
            <div className="flex items-center">
              <FaExclamationTriangle className="text-yellow-500 text-2xl mr-4" />
              <div>
                <p className="text-sm text-gray-600">Low Stock Items</p>
                <p className="text-2xl font-bold text-gray-800">{stats.lowStockItems}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-lg shadow-md"
          >
            <div className="flex items-center">
              <FaShoppingCart className="text-green-500 text-2xl mr-4" />
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-800">₹{stats.totalValue.toFixed(2)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-6 rounded-lg shadow-md"
          >
            <div className="flex items-center">
              <FaUsers className="text-purple-500 text-2xl mr-4" />
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalUsers}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* Inventory Management Tab */}
            {activeTab === 'inventory' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Inventory Management</h2>
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center"
                  >
                    <FaPlus className="mr-2" />
                    Add New Sweet
                  </button>
                </div>

                {/* Search and Filter */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 flex-1">
                    <FaSearch className="mr-2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search sweets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="outline-none w-full bg-transparent"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="">All Categories</option>
                    <option value="chocolate">Chocolate</option>
                    <option value="candy">Candy</option>
                    <option value="pastry">Pastry</option>
                    <option value="traditional">Traditional</option>
                  </select>
                </div>

                {/* Add/Edit Form */}
                {showAddForm && (
                  <div className="bg-gray-50 p-6 rounded-lg mb-6">
                    <h3 className="text-lg font-semibold mb-4">
                      {editingSweet ? 'Edit Sweet' : 'Add New Sweet'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Name"
                        value={newSweet.name}
                        onChange={(e) => setNewSweet({ ...newSweet, name: e.target.value })}
                        className="border p-2 rounded"
                      />
                      <input
                        type="text"
                        placeholder="Category"
                        value={newSweet.category}
                        onChange={(e) => setNewSweet({ ...newSweet, category: e.target.value })}
                        className="border p-2 rounded"
                      />
                      <input
                        type="number"
                        placeholder="Price"
                        value={newSweet.price}
                        onChange={(e) => setNewSweet({ ...newSweet, price: e.target.value })}
                        className="border p-2 rounded"
                      />
                      <input
                        type="number"
                        placeholder="Quantity"
                        value={newSweet.quantity}
                        onChange={(e) => setNewSweet({ ...newSweet, quantity: e.target.value })}
                        className="border p-2 rounded"
                      />
                      <input
                        type="text"
                        placeholder="Image URL"
                        value={newSweet.imageUrl}
                        onChange={(e) => setNewSweet({ ...newSweet, imageUrl: e.target.value })}
                        className="border p-2 rounded"
                      />
                    </div>
                    <textarea
                      placeholder="Description"
                      value={newSweet.description}
                      onChange={(e) => setNewSweet({ ...newSweet, description: e.target.value })}
                      className="border p-2 rounded mt-4 w-full"
                      rows={3}
                    />
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={handleAddOrUpdateSweet}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
                      >
                        {editingSweet ? 'Update Sweet' : 'Add Sweet'}
                      </button>
                      <button
                        onClick={() => {
                          setShowAddForm(false);
                          setEditingSweet(null);
                          setNewSweet({ name: '', category: '', price: '', quantity: '', description: '', imageUrl: '' });
                        }}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Sweets Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredSweets.map((sweet) => (
                        <tr key={sweet.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {sweet.imageUrl && (
                                <img className="h-10 w-10 rounded-full mr-3" src={sweet.imageUrl} alt={sweet.name} />
                              )}
                              <div>
                                <div className="text-sm font-medium text-gray-900">{sweet.name}</div>
                                {sweet.description && (
                                  <div className="text-sm text-gray-500">{sweet.description}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{sweet.category}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{sweet.price}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sweet.quantity}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {sweet.quantity < 10 ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                <FaExclamationTriangle className="mr-1" />
                                Low Stock
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <FaCheckCircle className="mr-1" />
                                In Stock
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => {
                                  setEditingSweet(sweet);
                                  setNewSweet({
                                    name: sweet.name,
                                    category: sweet.category,
                                    price: sweet.price.toString(),
                                    quantity: sweet.quantity.toString(),
                                    description: sweet.description || '',
                                    imageUrl: sweet.imageUrl || ''
                                  });
                                  setShowAddForm(true);
                                }}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                <FaEdit />
                              </button>
                              <button
                                onClick={() => {
                                  const quantity = prompt('Enter quantity to restock:');
                                  if (quantity && !isNaN(Number(quantity))) {
                                    handleRestock(sweet.id, Number(quantity));
                                  }
                                }}
                                className="text-green-600 hover:text-green-900"
                              >
                                <FaBox />
                              </button>
                              <button
                                onClick={() => handleDeleteSweet(sweet.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* User Management Tab */}
            {activeTab === 'users' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">User Management</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white border border-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              user.role === 'admin' 
                                ? 'bg-purple-100 text-purple-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.lastLogin}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <FaCheckCircle className="mr-1" />
                              Active
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button className="text-blue-600 hover:text-blue-900">
                                <FaEdit />
                              </button>
                              <button className="text-red-600 hover:text-red-900">
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Analytics Dashboard</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Category Distribution</h3>
                    <div className="space-y-2">
                      {Object.entries(
                        sweets.reduce((acc, sweet) => {
                          acc[sweet.category] = (acc[sweet.category] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>)
                      ).map(([category, count]) => (
                        <div key={category} className="flex justify-between">
                          <span className="capitalize">{category}</span>
                          <span className="font-semibold">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Price Range Analysis</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Average Price</span>
                        <span className="font-semibold">
                          ₹{(sweets.reduce((sum, sweet) => sum + sweet.price, 0) / sweets.length || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Highest Price</span>
                        <span className="font-semibold">
                          ₹{Math.max(...sweets.map(s => s.price), 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Lowest Price</span>
                        <span className="font-semibold">
                          ₹{Math.min(...sweets.map(s => s.price), 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">System Settings</h2>
                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">General Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Shop Name</label>
                        <input
                          type="text"
                          defaultValue="Sweet Shop Management"
                          className="border border-gray-300 rounded-lg px-3 py-2 w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Low Stock Threshold</label>
                        <input
                          type="number"
                          defaultValue="10"
                          className="border border-gray-300 rounded-lg px-3 py-2 w-full"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Notification Settings</h3>
                    <div className="space-y-4">
                      <label className="flex items-center">
                        <input type="checkbox" defaultChecked className="mr-2" />
                        Email notifications for low stock
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" defaultChecked className="mr-2" />
                        Daily sales reports
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="mr-2" />
                        Weekly inventory reports
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default AdminControls;
