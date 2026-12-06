import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Normalize Axios errors into a predictable shape with message and field errors.
 */
const parseApiError = (error, fallbackMessage) => {
  const responseData = error?.response?.data;
  const message =
    responseData?.message ||
    (error?.code === 'ECONNABORTED'
      ? 'Request timed out. Please try again.'
      : error?.message === 'Network Error'
      ? 'Cannot connect to backend server. Ensure the API server is running.'
      : fallbackMessage);

  const normalized = new Error(message);
  normalized.fieldErrors = responseData?.errors || {};
  return normalized;
};

export const fetchDashboardStats = async () => {
  try {
    const response = await apiClient.get('/products/stats');
    return response.data.data;
  } catch (error) {
    throw parseApiError(error, 'Failed to load dashboard statistics');
  }
};

export const fetchProducts = async ({ search = '', category = 'All', stock = '' } = {}) => {
  try {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category && category !== 'All') params.category = category;
    if (stock && stock !== 'all') params.stock = stock;

    const response = await apiClient.get('/products', { params });
    return response.data.data;
  } catch (error) {
    throw parseApiError(error, 'Failed to load products');
  }
};

export const createProduct = async (productData) => {
  try {
    const response = await apiClient.post('/products', productData);
    return response.data;
  } catch (error) {
    throw parseApiError(error, 'Failed to add product');
  }
};

export const updateProduct = async (id, productData) => {
  try {
    const response = await apiClient.put(`/products/${id}`, productData);
    return response.data;
  } catch (error) {
    throw parseApiError(error, 'Failed to update product');
  }
};

export const deleteProduct = async (id) => {
  try {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
  } catch (error) {
    throw parseApiError(error, 'Failed to delete product');
  }
};
