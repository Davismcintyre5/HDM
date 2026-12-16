import client from './axios';

const hdmApi = {
  getCompany: () => client.get('/hdm/api/company'),
  getServices: () => client.get('/hdm/api/services'),
  getApps: (params) => client.get('/hdm/api/apps', { params }),
  getFeaturedApps: () => client.get('/hdm/api/apps/featured'),
  getAppCategories: () => client.get('/hdm/api/apps/categories'),
  getAppBySlug: (slug) => client.get(`/hdm/api/apps/${slug}`),
  likeApp: (id) => client.post(`/hdm/api/apps/${id}/like`),
  incrementAppView: (id) => client.post(`/hdm/api/apps/${id}/view`),
  getProjects: () => client.get('/hdm/api/projects'),
  getFeaturedProjects: () => client.get('/hdm/api/projects/featured'),
  getPhotos: (params) => client.get('/hdm/api/photos', { params }),
  submitContact: (data) => client.post('/hdm/api/contact', data),
  getApprovedReviews: () => client.get('/hdm/api/reviews'),
  submitReview: (data) => client.post('/hdm/api/reviews', data),
  createPublicPayment: (data) =>
    client.post('/hdm/api/public/payments', data),
  getPublicPaymentStatus: (id) =>
    client.get(`/hdm/api/public/payments/${id}`),
  downloadPublicReceipt: (id) =>
    client.get(`/hdm/api/public/payments/${id}/receipt.pdf`, {
      responseType: 'blob',
    }),
  getAiConfig: () => client.get('/hdm/api/ai/config'),
  aiChat: (message) =>
    client.post('/hdm/api/ai/chat', { message }, { timeout: 60000 }),
};

export default hdmApi;