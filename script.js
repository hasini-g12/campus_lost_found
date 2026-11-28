const API_URL = 'http://localhost:5000/api/items';

const itemForm = document.getElementById('itemForm');
const itemsContainer = document.getElementById('itemsContainer');
const searchInput = document.getElementById('searchInput');
const filterType = document.getElementById('filterType');
const filterStatus = document.getElementById('filterStatus');

// Fetch and display items on page load
document.addEventListener('DOMContentLoaded', fetchItems);

// Re-fetch when filters or search change
searchInput.addEventListener('input', fetchItems);
filterType.addEventListener('change', fetchItems);
filterStatus.addEventListener('change', fetchItems);

// Handle Form Submission
itemForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const itemData = {
    type: document.getElementById('type').value,
    title: document.getElementById('title').value,
    category: document.getElementById('category').value,
    location: document.getElementById('location').value,
    date: document.getElementById('date').value,
    contactName: document.getElementById('contactName').value,
    contactInfo: document.getElementById('contactInfo').value,
    description: document.getElementById('description').value
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData)
    });

    if (response.ok) {
      itemForm.reset();
      fetchItems();
      alert('Report submitted successfully!');
    } else {
      alert('Error submitting report.');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Cannot connect to backend server. Make sure server.js is running.');
  }
});

// Fetch Items from Backend
async function fetchItems() {
  const params = new URLSearchParams({
    type: filterType.value,
    status: filterStatus.value,
    search: searchInput.value.trim()
  });

  try {
    const response = await fetch(`${API_URL}?${params.toString()}`);
    const items = await response.json();
    renderItems(items);
  } catch (error) {
    console.error('Error fetching items:', error);
    itemsContainer.innerHTML = '<p>Unable to load items. Check if the backend server is running on port 5000.</p>';
  }
}

// Render Item Cards
function renderItems(items) {
  if (items.length === 0) {
    itemsContainer.innerHTML = '<p>No lost or found items match your filters.</p>';
    return;
  }

  itemsContainer.innerHTML = items.map(item => `
    <div class="item-card ${item.type.toLowerCase()}">
      <div>
        <div class="badges">
          <span class="badge ${item.type === 'Lost' ? 'badge-lost' : 'badge-found'}">${item.type}</span>
          <span class="badge ${item.status === 'Open' ? 'badge-open' : 'badge-claimed'}">${item.status}</span>
        </div>
        <div class="item-title">${item.title}</div>
        <div class="item-meta"><strong>Category:</strong> ${item.category}</div>
        <div class="item-meta"><strong>Location:</strong> ${item.location}</div>
        <div class="item-meta"><strong>Date:</strong> ${item.date}</div>
        <p class="item-desc">${item.description}</p>
        <div class="item-meta"><strong>Contact:</strong> ${item.contactName} (${item.contactInfo})</div>
      </div>

      <div class="card-actions">
        <button 
          class="btn-claim" 
          onclick="markAsClaimed('${item._id}')" 
          ${item.status === 'Claimed' ? 'disabled' : ''}>
          ${item.status === 'Claimed' ? 'Claimed' : 'Mark as Claimed'}
        </button>
        <button class="btn-delete" onclick="deleteItem('${item._id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

// Mark Item as Claimed
async function markAsClaimed(id) {
  try {
    const response = await fetch(`${API_URL}/${id}/claim`, { method: 'PATCH' });
    if (response.ok) fetchItems();
  } catch (error) {
    console.error('Error updating status:', error);
  }
}

// Delete Item
async function deleteItem(id) {
  if (!confirm('Are you sure you want to delete this report?')) return;
  try {
    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (response.ok) fetchItems();
  } catch (error) {
    console.error('Error deleting item:', error);
  }
}