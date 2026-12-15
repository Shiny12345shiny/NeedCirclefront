
import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import './AddItem.css'

function AddItem({ onBack, onSuccess }) {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [condition, setCondition] = useState('GOOD')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await apiRequest('/categories/')
        setCategories(
          Array.isArray(data) ? data : data.results || []
        )
      } catch (err) {
        setMessage(err.message)
      }
    }

    loadCategories()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!name.trim() || !category || !description.trim()) {
      setMessage('Please fill all fields.')
      return
    }

    try {
      setLoading(true)

      await apiRequest('/items/', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          category: Number(category),
          description: description.trim(),
          condition: condition
        })
      })

     setMessage('Item added successfully!')

      setName('')
      setCategory('')
      setDescription('')
      setCondition('GOOD')

   
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-item-container">
      <button onClick={onBack} className="back-button">
        ← Back
      </button>

      <div className="add-item-card">
        <h2>Post an Item</h2>
        <p>Share something useful with your community.</p>

        <form onSubmit={handleSubmit}>
          <label>Item Name</label>
          <input
            type="text"
            placeholder="Enter item name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Select category</option>

            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <label>Description</label>
          <textarea
            placeholder="Describe your item"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label>Condition</label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          >
            <option value="NEW">New</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add Item'}
          </button>
        </form>

       {message && (
  <div className="success-message">
    <span>✓</span> {message}
  </div>
)}

{message === 'Item added successfully!' && (
  <button type="button" onClick={onSuccess}>
    Go to Home
  </button>
)}
      </div>
    </div>
  )
}

export default AddItem
