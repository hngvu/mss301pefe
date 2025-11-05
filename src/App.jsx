import React, { useState, useEffect } from 'react'
import './index.css'

const API_BASE_URL = 'http://localhost:8080'

const App = () => {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [userRole, setUserRole] = useState('')
  const [blindBoxes, setBlindBoxes] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [currentBlindBox, setCurrentBlindBox] = useState({
    name: '',
    rarity: '',
    price: '',
    releaseDate: '',
    stock: '',
    brandId: '',
    categoryId: ''
  })
  const [editingId, setEditingId] = useState(null)
  const [popupMessage, setPopupMessage] = useState('')
  const [showPopup, setShowPopup] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmCallback, setConfirmCallback] = useState(null)
  const [formErrors, setFormErrors] = useState({})

  // Show popup message
  const showMessage = (message) => {
    setPopupMessage(message)
    setShowPopup(true)
  }

  // Show confirm dialog
  const showConfirmDialog = (message, callback) => {
    setPopupMessage(message)
    setConfirmCallback(() => callback)
    setShowConfirm(true)
  }

  // Check if user is logged in on mount and fetch blind boxes
  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedEmail = localStorage.getItem('email')
    const storedRole = localStorage.getItem('role')
    
    if (token && storedEmail) {
      setUserEmail(storedEmail)
      setUserRole(storedRole || '')
    }
    
    // Fetch blind boxes for all users (logged in or not)
    fetchBlindBoxes()
  }, [])

  // Fetch blind boxes (no auth required)
  const fetchBlindBoxes = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = {
        'Content-Type': 'application/json'
      }
      
      // Add authorization header only if token exists
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      
      const response = await fetch(`${API_BASE_URL}/blindbox/blindboxes`, {
        method: 'GET',
        headers
      })

      if (response.ok) {
        const data = await response.json()
        setBlindBoxes(data)
      } else {
        console.log('Failed to fetch blind boxes')
      }
    } catch (error) {
      console.error('Error fetching blind boxes:', error)
    }
  }

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = {
        'Content-Type': 'application/json'
      }
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      
      const response = await fetch(`${API_BASE_URL}/blindbox/blindboxes/categories`, {
        method: 'GET',
        headers
      })

      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      } else {
        console.log('Failed to fetch categories')
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  // Fetch brands
  const fetchBrands = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = {
        'Content-Type': 'application/json'
      }
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      
      const response = await fetch(`${API_BASE_URL}/brand/brands`, {
        method: 'GET',
        headers
      })

      if (response.ok) {
        const data = await response.json()
        setBrands(data)
      } else {
        console.log('Failed to fetch brands')
      }
    } catch (error) {
      console.error('Error fetching brands:', error)
    }
  }

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault()
    
    try {
      const response = await fetch(`${API_BASE_URL}/account/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })
      
      if (response.ok) {
        const token = await response.text() // Get JWT token as text
        console.log('Received token:', token)
        // Decode JWT token to extract user information
        const decodedToken = decodeJWT(token)
        
        if (decodedToken) {
          // Store token and user info in localStorage
          localStorage.setItem('token', token)
          localStorage.setItem('email', decodedToken.email || email)
          localStorage.setItem('role', decodedToken.role || decodedToken.Role || '')
          
          setUserEmail(decodedToken.email || email)
          setUserRole(decodedToken.role || decodedToken.Role || '')
          setIsLoginModalOpen(false)
          setEmail('')
          setPassword('')
          
          // Fetch blind boxes after login
          fetchBlindBoxes()
        } else {
          showMessage('Failed to decode token')
        }
      } else {
        showMessage('Login failed. Please check your credentials.')
      }
    } catch (error) {
      console.error('Error during login:', error)
      showMessage('An error occurred during login.')
    }
  }

  // Decode JWT token
  const decodeJWT = (token) => {
    try {
      // JWT token has 3 parts separated by dots: header.payload.signature
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
      
      return JSON.parse(jsonPayload)
    } catch (error) {
      console.error('Error decoding JWT:', error)
      return null
    }
  }

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('email')
    localStorage.removeItem('role')
    setUserEmail('')
    setUserRole('')
    // Keep blind boxes visible after logout
    fetchBlindBoxes()
  }

  // Handle add blind box
  const handleAddBlindBox = async (e) => {
    e.preventDefault()
    setFormErrors({}) // Clear previous errors
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/blindbox/blindboxes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(currentBlindBox)
      })
      
      if (response.ok) {
        setIsAddModalOpen(false)
        setCurrentBlindBox({
          name: '',
          rarity: '',
          price: '',
          releaseDate: '',
          stock: '',
          brandId: '',
          categoryId: ''
        })
        setFormErrors({})
        fetchBlindBoxes()
      } else {
        const errorData = await response.json()
        
        if (typeof errorData === 'object' && errorData !== null) {
          // Set field-specific errors
          setFormErrors(errorData)
        } else {
          showMessage('Failed to add blind box')
        }
      }
    } catch (error) {
      console.error('Error adding blind box:', error)
      showMessage('An error occurred while adding blind box.')
    }
  }

  // Handle update blind box
  const handleUpdateBlindBox = async (e) => {
    e.preventDefault()
    setFormErrors({}) // Clear previous errors
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/blindbox/blindboxes/${editingId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(currentBlindBox)
      })
      
      if (response.ok) {
        setIsEditModalOpen(false)
        setEditingId(null)
        setCurrentBlindBox({
          name: '',
          rarity: '',
          price: '',
          releaseDate: '',
          stock: '',
          brandId: '',
          categoryId: ''
        })
        setFormErrors({})
        fetchBlindBoxes()
      } else {
        const errorData = await response.json()
        
        if (typeof errorData === 'object' && errorData !== null) {
          // Set field-specific errors
          setFormErrors(errorData)
        } else {
          showMessage('Failed to update blind box')
        }
      }
    } catch (error) {
      console.error('Error updating blind box:', error)
      showMessage('An error occurred while updating blind box.')
    }
  }

  // Handle delete blind box
  const handleDeleteBlindBox = async (id) => {
    showConfirmDialog('Are you sure you want to delete this blind box?', async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch(`${API_BASE_URL}/blindbox/blindboxes/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          fetchBlindBoxes()
        } else {
          showMessage('Failed to delete blind box')
        }
      } catch (error) {
        console.error('Error deleting blind box:', error)
        showMessage('An error occurred while deleting blind box.')
      }
    })
  }

  // Open edit modal
  const openEditModal = (blindBox) => {
    setEditingId(blindBox.id)
    setCurrentBlindBox({
      name: blindBox.name || '',
      rarity: blindBox.rarity || '',
      price: blindBox.price || '',
      releaseDate: blindBox.releaseDate || '',
      stock: blindBox.stock || '',
      brandId: blindBox.brandId || blindBox.brand?.id || '',
      categoryId: blindBox.categoryId || blindBox.category?.id || ''
    })
    setFormErrors({}) // Clear errors
    fetchCategories()
    fetchBrands()
    setIsEditModalOpen(true)
  }

  // Open add modal
  const openAddModal = () => {
    setFormErrors({}) // Clear errors
    fetchCategories()
    fetchBrands()
    setIsAddModalOpen(true)
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>Blind Box Management</h1>
        <div className="header-actions">
          {userEmail ? (
            <>
              <span className="user-email">{userEmail}</span>
              <button onClick={handleLogout} className="btn btn-logout">
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => setIsLoginModalOpen(true)} className="btn btn-login">
              Login
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Add Button (only for role "1") */}
        {userEmail && userRole === "1" && (
          <div className="table-actions">
            <button 
              onClick={openAddModal} 
              className="btn btn-add"
            >
              + Add Blind Box
            </button>
          </div>
        )}

        {/* Blind Box Table - Visible to all users */}
        <div className="table-container">
          <table className="blind-box-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Rarity</th>
                <th>Price</th>
                <th>Release Date</th>
                <th>Stock</th>
                <th>Category</th>
                {userEmail && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {blindBoxes.length > 0 ? (
                blindBoxes.map((box) => (
                  <tr key={box.id}>
                    <td>{box.id}</td>
                    <td>{box.name}</td>
                    <td>{box.rarity}</td>
                    <td>${box.price}</td>
                    <td>{box.releaseDate}</td>
                    <td>{box.stock}</td>
                    <td>{box.category?.name || box.categoryName || box.categoryId || 'N/A'}</td>
                    {userEmail && (
                      <td className="actions-cell">
                        <button 
                          onClick={() => openEditModal(box)} 
                          className="btn btn-update"
                        >
                          Update
                        </button>
                        <button 
                          onClick={() => handleDeleteBlindBox(box.id)} 
                          className="btn btn-delete"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={userEmail ? "8" : "7"} className="empty-message">
                    No blind boxes found. {userEmail && userRole === "1" && "Click 'Add Blind Box' to create one."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="modal-overlay" onClick={() => setIsLoginModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                />
              </div>
              <div className="form-group">
                <label>Password:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Login</button>
                <button 
                  type="button" 
                  onClick={() => setIsLoginModalOpen(false)} 
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <h2>Add Blind Box</h2>
            <form onSubmit={handleAddBlindBox}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name:</label>
                  <input
                    type="text"
                    className={formErrors.name ? 'error' : ''}
                    value={currentBlindBox.name}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, name: e.target.value})}
                    required
                    placeholder="Enter name"
                  />
                  {formErrors.name && <span className="error-message">{formErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label>Rarity:</label>
                  <input
                    type="text"
                    className={formErrors.rarity ? 'error' : ''}
                    value={currentBlindBox.rarity}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, rarity: e.target.value})}
                    required
                    placeholder="Enter rarity"
                  />
                  {formErrors.rarity && <span className="error-message">{formErrors.rarity}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price:</label>
                  <input
                    type="number"
                    step="0.01"
                    className={formErrors.price ? 'error' : ''}
                    value={currentBlindBox.price}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, price: e.target.value})}
                    required
                    placeholder="Enter price"
                  />
                  {formErrors.price && <span className="error-message">{formErrors.price}</span>}
                </div>
                <div className="form-group">
                  <label>Stock:</label>
                  <input
                    type="number"
                    className={formErrors.stock ? 'error' : ''}
                    value={currentBlindBox.stock}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, stock: e.target.value})}
                    required
                    placeholder="Enter stock"
                  />
                  {formErrors.stock && <span className="error-message">{formErrors.stock}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Brand:</label>
                  <select
                    className={formErrors.brandId ? 'error' : ''}
                    value={currentBlindBox.brandId}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, brandId: e.target.value})}
                    required
                  >
                    <option value="">Select a brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.brandId && <span className="error-message">{formErrors.brandId}</span>}
                </div>
                <div className="form-group">
                  <label>Category:</label>
                  <select
                    className={formErrors.categoryId ? 'error' : ''}
                    value={currentBlindBox.categoryId}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, categoryId: e.target.value})}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.categoryId && <span className="error-message">{formErrors.categoryId}</span>}
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Add</button>
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)} 
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <h2>Update Blind Box</h2>
            <form onSubmit={handleUpdateBlindBox}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name:</label>
                  <input
                    type="text"
                    className={formErrors.name ? 'error' : ''}
                    value={currentBlindBox.name}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, name: e.target.value})}
                    required
                    placeholder="Enter name"
                  />
                  {formErrors.name && <span className="error-message">{formErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label>Rarity:</label>
                  <input
                    type="text"
                    className={formErrors.rarity ? 'error' : ''}
                    value={currentBlindBox.rarity}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, rarity: e.target.value})}
                    required
                    placeholder="Enter rarity"
                  />
                  {formErrors.rarity && <span className="error-message">{formErrors.rarity}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price:</label>
                  <input
                    type="number"
                    step="0.01"
                    className={formErrors.price ? 'error' : ''}
                    value={currentBlindBox.price}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, price: e.target.value})}
                    required
                    placeholder="Enter price"
                  />
                  {formErrors.price && <span className="error-message">{formErrors.price}</span>}
                </div>
                <div className="form-group">
                  <label>Stock:</label>
                  <input
                    type="number"
                    className={formErrors.stock ? 'error' : ''}
                    value={currentBlindBox.stock}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, stock: e.target.value})}
                    required
                    placeholder="Enter stock"
                  />
                  {formErrors.stock && <span className="error-message">{formErrors.stock}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Brand:</label>
                  <select
                    className={formErrors.brandId ? 'error' : ''}
                    value={currentBlindBox.brandId}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, brandId: e.target.value})}
                    required
                  >
                    <option value="">Select a brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.brandId && <span className="error-message">{formErrors.brandId}</span>}
                </div>
                <div className="form-group">
                  <label>Category:</label>
                  <select
                    className={formErrors.categoryId ? 'error' : ''}
                    value={currentBlindBox.categoryId}
                    onChange={(e) => setCurrentBlindBox({...currentBlindBox, categoryId: e.target.value})}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.categoryId && <span className="error-message">{formErrors.categoryId}</span>}
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Update</button>
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)} 
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Message */}
      {showPopup && (
        <div className="modal-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-message">{popupMessage}</div>
            <div className="popup-actions">
              <button onClick={() => setShowPopup(false)} className="btn btn-primary">
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-message">{popupMessage}</div>
            <div className="popup-actions">
              <button 
                onClick={() => {
                  setShowConfirm(false)
                  if (confirmCallback) confirmCallback()
                }} 
                className="btn btn-primary"
              >
                Yes
              </button>
              <button 
                onClick={() => setShowConfirm(false)} 
                className="btn btn-secondary"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App