'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSearch, 
  FaShoppingCart, 
  FaBox, 
  FaChartBar, 
  FaExclamationTriangle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import Navigation from '../components/Navigation';

const SweetShopDashboard: React.FC = () => {
  const [sweets, setSweets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [isAdmin, setIsAdmin] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSweet, setNewSweet] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    description: '',
    imageUrl: ''
  });
  const [editingSweet, setEditingSweet] = useState<any>(null);
  const [stats, setStats] = useState({
    totalSweets: 0,
    lowStockItems: 0,
    totalValue: 0,
    averagePrice: 0
  });

  // Use a single base constant everywhere (Vite: use import.meta.env not process.env)
  const API_BASE =
    (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';

  // Initial load
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      fetchUserRole(storedToken);
    }
    fetchSweets();
  }, []);

  const fetchUserRole = async (jwt: string) => {
    try {
      const response = await axios.get(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      setIsAdmin(response.data.role === 'admin');
    } catch (err) {
      console.error('Role fetch failed', err);
      // Fallback: decode the token safely
      try {
        const [, payloadBase64] = jwt.split('.');
        const payload = JSON.parse(atob(payloadBase64));
        setIsAdmin(Boolean(payload.isAdmin));
      } catch {
        setIsAdmin(false);
      }
    }
  };

  const fetchSweets = async () => {
    setLoading(true);
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get(`${API_BASE}/api/sweets`, { headers });
      setSweets(response.data);
      setError(null);
      
      // Calculate stats
      const totalValue = response.data.reduce((sum: number, sweet: any) => sum + (sweet.price * sweet.quantity), 0);
      const lowStockItems = response.data.filter((sweet: any) => sweet.quantity < 10).length;
      const averagePrice = response.data.length > 0 ? response.data.reduce((sum: number, sweet: any) => sum + sweet.price, 0) / response.data.length : 0;
      
      setStats({
        totalSweets: response.data.length,
        lowStockItems,
        totalValue,
        averagePrice
      });
    } catch {
      setError('Failed to load sweets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddOrUpdateSweet = async () => {
    if (!newSweet.name || !newSweet.category || !newSweet.price) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const url = editingSweet
        ? `${API_BASE}/api/sweets/${editingSweet.id}`
        : `${API_BASE}/api/sweets`;

      const method = editingSweet ? 'put' : 'post';
      await axios[method](url, newSweet, { headers });

      toast.success(
        editingSweet ? 'Sweet updated successfully' : 'Sweet added successfully'
      );

      setShowAddForm(false);
      setNewSweet({ name: '', category: '', price: '', quantity: '', description: '', imageUrl: '' });
      setEditingSweet(null);
      fetchSweets();
    } catch {
      toast.error('Error saving sweet');
    }
  };

  const handleDeleteSweet = async (id: string) => {
    try {
      await axios.delete(`${API_BASE}/api/sweets/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Sweet deleted successfully');
      fetchSweets();
    } catch {
      toast.error('Error deleting sweet');
    }
  };

  // Filtering logic
  const filteredSweets = sweets
    .filter(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(s => (categoryFilter ? s.category === categoryFilter : true))
    .filter(s => s.price >= priceRange.min && s.price <= priceRange.max);

  // --- Render ---
  if (loading) {
    return (
      <div className="p-6">
        <h2 className="text-3xl font-bold text-center mb-6">
          Loading Sweet Shop Dashboard...
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-gray-200 h-40 animate-pulse rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h2 className="text-2xl text-red-500 text-center">{error}</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation isAdmin={true} onLogout={() => {
        setToken(null);
        setIsAdmin(false);
      }} />
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            🍬 Sweet Shop Dashboard 🍭
          </h1>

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
              <FaChartBar className="text-purple-500 text-2xl mr-4" />
              <div>
                <p className="text-sm text-gray-600">Average Price</p>
                <p className="text-2xl font-bold text-gray-800">₹{stats.averagePrice.toFixed(2)}</p>
              </div>
            </div>
          </motion.div>
        </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Search & Filter</h3>
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Sweets</label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="lg:w-48">
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
            >
              <option value="">All Categories</option>
              <option value="Indian">Indian</option>
              <option value="Western">Western</option>
              <option value="Italian">Italian</option>
              <option value="Middle Eastern">Middle Eastern</option>
              <option value="Japanese">Japanese</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="lg:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                value={priceRange.min}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPriceRange(prev => ({ ...prev, min: Math.min(val, prev.max - 1) }));
                }}
              />
              <span className="text-gray-500">to</span>
              <input
                type="number"
                placeholder="Max"
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                value={priceRange.max}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPriceRange(prev => ({ ...prev, max: Math.max(val, prev.min + 1) }));
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Admin controls */}
      {isAdmin && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-800">Inventory Management</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-6 py-2 rounded-lg flex items-center font-medium transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <FaPlus className="mr-2" /> 
              {editingSweet ? 'Edit Sweet' : 'Add New Sweet'}
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showAddForm && isAdmin && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-lg shadow-md p-6 mb-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">
              {editingSweet ? 'Edit Sweet' : 'Add New Sweet'}
            </h3>
            <button
              onClick={() => {
                setShowAddForm(false);
                setEditingSweet(null);
                setNewSweet({ name: '', category: '', price: '', quantity: '', description: '', imageUrl: '' });
              }}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sweet Name *</label>
              <input
                type="text"
                placeholder="Enter sweet name"
                value={newSweet.name}
                onChange={(e) => setNewSweet({ ...newSweet, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
              <select
                value={newSweet.category}
                onChange={(e) => setNewSweet({ ...newSweet, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              >
                <option value="">Select Category</option>
                <option value="Indian">Indian</option>
                <option value="Western">Western</option>
                <option value="Italian">Italian</option>
                <option value="Middle Eastern">Middle Eastern</option>
                <option value="Japanese">Japanese</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="Enter price"
                value={newSweet.price}
                onChange={(e) => setNewSweet({ ...newSweet, price: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantity *</label>
              <input
                type="number"
                placeholder="Enter quantity"
                value={newSweet.quantity}
                onChange={(e) => setNewSweet({ ...newSweet, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
              <input
                type="url"
                placeholder="Enter image URL (optional)"
                value={newSweet.imageUrl}
                onChange={(e) => setNewSweet({ ...newSweet, imageUrl: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                placeholder="Enter description (optional)"
                value={newSweet.description}
                onChange={(e) => setNewSweet({ ...newSweet, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none resize-none"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setEditingSweet(null);
                setNewSweet({ name: '', category: '', price: '', quantity: '', description: '', imageUrl: '' });
              }}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddOrUpdateSweet}
              className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-medium"
            >
              {editingSweet ? 'Update Sweet' : 'Add Sweet'}
            </button>
          </div>
        </motion.div>
      )}

      {/* Sweet Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredSweets.map((sweet) => (
          <motion.div
            key={sweet.id}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden"
            whileHover={{ scale: 1.02 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Image Section */}
            <div className="relative h-48 bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center">
              {sweet.imageUrl ? (
                <img
                  src={sweet.imageUrl}
                  alt={sweet.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-6xl">🍬</div>
              )}
              {/* Stock Badge */}
              <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
                sweet.quantity < 10 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-green-100 text-green-800'
              }`}>
                {sweet.quantity < 10 ? 'Low Stock' : 'In Stock'}
              </div>
            </div>

            {/* Content Section */}
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="text-lg font-bold text-gray-800 line-clamp-1">{sweet.name}</h4>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full capitalize">
                  {sweet.category}
                </span>
              </div>
              
              <p className="text-2xl font-bold text-green-600 mb-2">
                ₹{sweet.price}
              </p>
              
              <p className="text-sm text-gray-500 mb-3">
                Quantity: <span className="font-semibold">{sweet.quantity}</span>
              </p>

              {sweet.description && (
                <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                  {sweet.description}
                </p>
              )}

              {/* Admin Actions */}
              {isAdmin && (
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    aria-label="Edit sweet"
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
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-sm flex items-center gap-1 transition-colors"
                  >
                    <FaEdit className="text-xs" />
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label="Delete sweet"
                    onClick={() => handleDeleteSweet(sweet.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-sm flex items-center gap-1 transition-colors"
                  >
                    <FaTrash className="text-xs" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
        </div>
      </div>
    </div>
  );
};

export default SweetShopDashboard;
