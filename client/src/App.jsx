// Import the React hooks we need: useState for data, useEffect for running code on page load
import { useState, useEffect } from 'react';

// Base URL of our backend API, stored once so we don't repeat it
const API_URL = 'http://localhost:5000/api/products';

// Starting (empty) values for the add-product form
const emptyForm = { name: '', sku: '', price: '', quantity: '' };

// The main component. React renders whatever it returns.
function App() {
  // List of products shown in the table (starts empty)
  const [products, setProducts] = useState([]);
  // True while the first fetch is running, so we can show "Loading..."
  const [loading, setLoading] = useState(true);
  // Error message if loading the list fails
  const [loadError, setLoadError] = useState('');
  // Current values typed into the add-product form
  const [form, setForm] = useState(emptyForm);
  // Error message for the add-product form (for example "SKU already exists")
  const [formError, setFormError] = useState('');
  // True while the add-product request is running, to disable the button
  const [submitting, setSubmitting] = useState(false);
  // Error message from a stock in/out or delete action
  const [stockError, setStockError] = useState('');

  // Fetches the product list from the API and stores it in state
  async function loadProducts() {
    try {
      // Send a GET request to the API
      const res = await fetch(API_URL);
      // Convert the response body from JSON text into a JavaScript object
      const data = await res.json();
      // Our API sends success: false on errors, so treat that as a failure
      if (!data.success) {
        throw new Error(data.message);
      }
      // Save the products; our API puts the list inside data.data
      setProducts(data.data);
      // Clear any earlier load error now that loading worked
      setLoadError('');
    } catch (err) {
      // Show the error message (or a default one) to the user
      setLoadError(err.message || 'Failed to load products');
    } finally {
      // Runs on success or failure: stop showing "Loading..."
      setLoading(false);
    }
  }

  // Run loadProducts once, right after the first render
  useEffect(() => {
    loadProducts();
  }, []); // the empty array means "run only once"

  // Runs every time the user types in any form input
  function handleChange(e) {
    // Copy the old form, then overwrite just the field being typed in
    // e.target.name is the input's name attribute, e.target.value is what was typed
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Runs when the add-product form is submitted
  async function handleSubmit(e) {
    // Stop the browser from reloading the page on submit
    e.preventDefault();
    // Clear any old form error
    setFormError('');
    // Mark the request as in progress (disables the button)
    setSubmitting(true);
    try {
      // Send a POST request to create the product
      const res = await fetch(API_URL, {
        method: 'POST', // we are creating something
        headers: { 'Content-Type': 'application/json' }, // tell the server we send JSON
        body: JSON.stringify({
          name: form.name, // text stays as text
          sku: form.sku,
          price: Number(form.price), // inputs give strings, so convert to numbers
          quantity: Number(form.quantity),
        }),
      });
      // Read the API's JSON reply
      const data = await res.json();
      // If the API says it failed, show its message and stop here
      if (!data.success) {
        setFormError(data.message);
        return;
      }
      // Success: empty the form for the next product
      setForm(emptyForm);
      // Reload the list so the new product appears in the table
      loadProducts();
    } catch (err) {
      // Network failure, such as the server being down
      setFormError('Could not reach the server');
    } finally {
      // Always re-enable the button when the request ends
      setSubmitting(false);
    }
  }

  // Changes stock for one product. type is 'stock-in' or 'stock-out'.
  async function changeStock(id, type) {
    // Ask the user how many units; prompt returns a string, or null if cancelled
    const input = window.prompt(
      type === 'stock-in' ? 'How many units to add?' : 'How many units to remove?'
    );
    // If the user pressed Cancel, do nothing
    if (input === null) return;

    // Clear any old stock error before trying again
    setStockError('');
    try {
      // POST to /api/products/<id>/stock-in or /stock-out
      const res = await fetch(`${API_URL}/${id}/${type}`, {
        method: 'POST', // this action changes data
        headers: { 'Content-Type': 'application/json' }, // we send JSON
        body: JSON.stringify({ quantity: Number(input) }), // convert text to a number
      });
      // Read the API's reply
      const data = await res.json();
      // If the API refused (for example "Insufficient stock"), show its message
      if (!data.success) {
        setStockError(data.message);
        return;
      }
      // Success: reload the list so the new quantity shows
      loadProducts();
    } catch (err) {
      // Network failure, such as the server being down
      setStockError('Could not reach the server');
    }
  }

  // Deletes one product by its id
  async function deleteProduct(id) {
    // Ask the user to confirm; confirm returns true (OK) or false (Cancel)
    if (!window.confirm('Delete this product?')) return;

    // Clear any old stock/delete error before trying again
    setStockError('');
    try {
      // Send a DELETE request to /api/products/<id>
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      // Read the API's JSON reply
      const data = await res.json();
      // If the API refused (for example "Product not found"), show its message
      if (!data.success) {
        setStockError(data.message);
        return;
      }
      // Success: reload the list so the deleted row disappears
      loadProducts();
    } catch (err) {
      // Network failure, such as the server being down
      setStockError('Could not reach the server');
    }
  }

  // While the first load is running, show only a loading message
  if (loading) return <p>Loading...</p>;

  // Everything below is the page layout (JSX)
  return (
    <div style={{ padding: 20 }}>
      <h1>Inventory</h1>

      {/* Add-product form; handleSubmit runs when it is submitted */}
      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        {/* Each input shows its value from state and updates state on change */}
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />{' '}
        <input name="sku" placeholder="SKU" value={form.sku} onChange={handleChange} required />{' '}
        <input name="price" type="number" min="0" placeholder="Price" value={form.price} onChange={handleChange} required />{' '}
        <input name="quantity" type="number" min="0" placeholder="Quantity" value={form.quantity} onChange={handleChange} required />{' '}
        {/* Disabled while submitting; the label changes to show progress */}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add product'}
        </button>
        {/* Show the form error only if there is one (the && trick) */}
        {formError && <p style={{ color: 'red' }}>{formError}</p>}
      </form>

      {/* Show the load error only if there is one */}
      {loadError && <p style={{ color: 'red' }}>{loadError}</p>}
      {/* Show the stock/delete error only if there is one */}
      {stockError && <p style={{ color: 'red' }}>{stockError}</p>}

      {/* If there are no products, show a message; otherwise show the table */}
      {products.length === 0 ? (
        <p>No products yet.</p>
      ) : (
        <table border="1" cellPadding="8">
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* Loop over the products and create one table row for each */}
            {products.map((p) => (
              // key helps React track each row; _id is unique per product
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>{p.price}</td>
                <td>{p.quantity}</td>
                <td>
                  {/* Arrow functions so these only run on click, not on render */}
                  <button onClick={() => changeStock(p._id, 'stock-in')}>+ Stock</button>{' '}
                  <button onClick={() => changeStock(p._id, 'stock-out')}>- Stock</button>{' '}
                  <button onClick={() => deleteProduct(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// Make the component available to main.jsx, which renders it on the page
export default App;