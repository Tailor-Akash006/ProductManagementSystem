const API = '/api/v1/products';
const $ = (id) => document.getElementById(id);
let currentProducts = [];

function showError(message) { $('errorBox').textContent = message; $('errorBox').classList.remove('d-none'); $('successBox').classList.add('d-none'); }
function showSuccess(message) { $('successBox').textContent = message; $('successBox').classList.remove('d-none'); $('errorBox').classList.add('d-none'); }
function clearMessages() { $('errorBox').classList.add('d-none'); $('successBox').classList.add('d-none'); }
async function request(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try { const body = await response.json(); message = body.details ? Object.values(body.details).join('; ') : (body.error || message); } catch (_) { /* response may be empty */ }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function renderProducts(products) {
  currentProducts = products;
  $('totalCount').textContent = products.length;
  $('lowCount').textContent = products.filter(p => p.lowStock).length;
  $('unitCount').textContent = products.reduce((sum, p) => sum + Number(p.quantity), 0);
  const rows = $('productRows');
  if (!products.length) { rows.innerHTML = '<tr><td colspan="7" class="text-center text-secondary py-4">No products found.</td></tr>'; return; }
  rows.innerHTML = products.map(p => `<tr>
    <td>${p.productId}</td><td class="fw-semibold">${escapeHtml(p.productName)}</td><td>${escapeHtml(p.category)}</td>
    <td>${Number(p.price).toFixed(2)}</td><td>${p.quantity}</td>
    <td>${p.lowStock ? '<span class="badge text-bg-warning">Low stock</span>' : '<span class="badge text-bg-success">In stock</span>'}</td>
    <td class="text-nowrap"><button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${p.productId}">Edit</button><button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${p.productId}">Delete</button></td>
  </tr>`).join('');
}
async function loadProducts(url = API, label = 'Showing all products') {
  clearMessages();
  try { const products = await request(url); renderProducts(products); $('reportStatus').textContent = label; }
  catch (error) { showError(error.message); }
}
function resetForm() { $('productForm').reset(); $('productId').value = ''; $('formTitle').textContent = 'Add Product'; $('saveButton').textContent = 'Add product'; $('cancelEdit').classList.add('d-none'); }
$('productForm').addEventListener('submit', async (event) => {
  event.preventDefault(); clearMessages();
  const id = $('productId').value;
  const product = { productName: $('productName').value.trim(), category: $('category').value.trim(), price: Number($('price').value), quantity: Number($('quantity').value) };
  if (!product.productName || !product.category || !Number.isFinite(product.price) || product.price <= 0 || !Number.isInteger(product.quantity) || product.quantity < 0) { showError('Enter a name and category, a price greater than 0.00, and a whole-number quantity of 0 or more.'); return; }
  try { await request(id ? `${API}/${id}` : API, { method: id ? 'PUT' : 'POST', body: JSON.stringify(product) }); resetForm(); await loadProducts(); showSuccess(id ? 'Product updated successfully.' : 'Product added successfully.'); }
  catch (error) { showError(error.message); }
});
$('productRows').addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]'); if (!button) return;
  const id = Number(button.dataset.id); const action = button.dataset.action;
  if (action === 'edit') {
    try { const p = await request(`${API}/${id}`); $('productId').value = p.productId; $('productName').value = p.productName; $('category').value = p.category; $('price').value = p.price; $('quantity').value = p.quantity; $('formTitle').textContent = `Edit Product #${id}`; $('saveButton').textContent = 'Save changes'; $('cancelEdit').classList.remove('d-none'); window.scrollTo({top: 0, behavior: 'smooth'}); }
    catch (error) { showError(error.message); }
  } else if (action === 'delete') {
    try {
      const p = await request(`${API}/${id}`);
      const details = [
        `Product ID: ${p.productId}`,
        `Name: ${p.productName}`,
        `Category: ${p.category}`,
        `Price: ${Number(p.price).toFixed(2)}`,
        `Quantity: ${p.quantity}`,
        `Stock status: ${p.lowStock ? 'Low stock' : 'In stock'}`
      ].join('\n');
      if (!confirm(`Are you sure you want to delete this product?\n\n${details}\n\nThis cannot be undone.`)) return;
      await request(`${API}/${id}`, {method: 'DELETE'});
      await loadProducts();
      showSuccess('Product deleted successfully.');
    } catch (error) { showError(error.message); }
  }
});
$('cancelEdit').addEventListener('click', resetForm);
$('refreshButton').addEventListener('click', () => loadProducts());
$('showAll').addEventListener('click', () => loadProducts());
$('priceReport').addEventListener('click', () => { const value = $('minPrice').value; if (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) return showError('Enter a minimum price of 0 or greater.'); loadProducts(reportUrl('price', {minPrice: value}), `Minimum price: ${Number(value).toFixed(2)}`); });
$('categoryReport').addEventListener('click', () => { const value = $('categoryFilter').value.trim(); if (!value) return showError('Enter a category to filter.'); loadProducts(reportUrl('category', {category: value}), `Category: ${value}`); });
$('topReport').addEventListener('click', () => { const value = Number($('topLimit').value); if (!Number.isInteger(value) || value < 1 || value > 100) return showError('Top-stock limit must be between 1 and 100.'); loadProducts(reportUrl('top-stock', {limit: String(value)}), `Top ${value} products by stock`); });
function reportUrl(report, parameters) { return `${API}/reports/${report}?${new URLSearchParams(parameters)}`; }
loadProducts();
