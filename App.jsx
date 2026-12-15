
import ItemCard from './components/ItemCard'
import { useEffect, useState } from 'react'
import './App.css'
import Disputes from './Disputes'
import AdminDisputes from './AdminDisputes'
import Register from './Register'
import Login from './Login'
import Profile from './Profile'
import MyBookings from './MyBookings'
import AddItem from './AddItem'
import BookingRequests from './BookingRequests'
import { apiRequest } from './api'
import Handover from './Handover'
import {
  Laptop,
  BookOpen,
  Dumbbell,
  House,
  Shirt,
  Wrench,
  Gamepad2,
  Guitar,
  Sprout,
  Armchair,
  Luggage,
  Baby,
  Brush,
  Camera,
  Pencil,
  Palette,
  Printer,
  Mouse,
  Blocks
} from 'lucide-react'

const ITEMS_PER_PAGE = 8

function App() {
  const [page, setPage] = useState('home')
  const [items, setItems] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')

  async function handleBooking() {
    if (!startDate || !endDate) {
      setBookingMessage('Please select both dates.')
      return
    }

    if (endDate < startDate) {
      setBookingMessage('End date must be after start date.')
      return
    }

    try {
      await apiRequest('/bookings/', {
        method: 'POST',
        body: JSON.stringify({
          item: selectedItem.id,
          start_date: startDate,
          end_date: endDate
        })
      })

      setBookingMessage('Booking request sent successfully!')
      setStartDate('')
      setEndDate('')
    } catch (err) {
      setBookingMessage(err.message)
    }
  }

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [itemData, categoryData] = await Promise.all([
          apiRequest('/items/'),
          apiRequest('/categories/')
        ])

        setItems(
          Array.isArray(itemData) ? itemData : itemData.results || []
        )

        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.results || []
        )
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadHomeData()
  }, [])

  async function handleLogout() {
    try {
      await apiRequest('/accounts/logout/', {
        method: 'POST',
        body: JSON.stringify({
          refresh: localStorage.getItem('refresh_token')
        })
      })
    } catch (err) {
      console.log(err.message)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_id')
      localStorage.removeItem('is_staff')

      setPage('home')
      alert('Logged out successfully!')
    }
  }

  const categoryIcons = {
    1: Laptop,
    2: BookOpen,
    3: Dumbbell,
    4: House,
    5: Shirt,
    6: Wrench,
    8: Gamepad2,
    9: Guitar,
    10: Sprout,
    11: Armchair,
    12: Luggage,
    13: Baby,
    14: Brush,
    15: Camera,
    16: Pencil,
    17: Palette,
    18: Printer,
    19: Mouse,
    20: Dumbbell,
    21: Blocks,
    22: Laptop
  }

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      String(item.category) === String(selectedCategory)

    const matchesSearch =
      (item.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE)

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE

  const currentItems = filteredItems.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  )

  // Existing pages
  if (page === 'bookings') {
    return <MyBookings onBack={() => setPage('home')} />
  }

  if (page === 'bookingrequests') {
    return <BookingRequests onBack={() => setPage('home')} />
  }

  if (page === 'handover') {
    return <Handover onBack={() => setPage('home')} />
  }

  if (page === 'disputes') {
    return <Disputes onBack={() => setPage('home')} />
  }

  // Admin Disputes page - staff users only
  if (page === 'adminDisputes') {
    if (localStorage.getItem('is_staff') !== 'true') {
      return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <h2>Access Denied</h2>
          <p>Only administrators can access this page.</p>
          <button onClick={() => setPage('home')}>
            Back to Home
          </button>
        </div>
      )
    }

    return (
      <AdminDisputes onBack={() => setPage('home')} />
    )
  }

  if (page === 'additem') {
    return (
      <AddItem
        onBack={() => setPage('home')}
        onSuccess={() => {
          setPage('home')
          window.location.reload()
        }}
      />
    )
  }

  if (page === 'profile') {
    return <Profile onBack={() => setPage('home')} />
  }

  if (page === 'login') {
    return (
      <Login
        onBack={() => setPage('home')}
        onRegister={() => setPage('register')}
      />
    )
  }

  if (page === 'register') {
    return (
      <Register
        onBack={() => setPage('home')}
        onLogin={() => setPage('login')}
      />
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">N</span> NeedCircle
        </div>

        <div className="navlinks">
          <a className="active" href="#">Home</a>
          <a href="#items">Explore</a>

          <a href="#" onClick={(e) => {
            e.preventDefault()
            setPage('bookings')
          }}>
            My Bookings
          </a>

          <a href="#" onClick={(e) => {
            e.preventDefault()
            setPage('bookingrequests')
          }}>
            Booking Requests
          </a>

          <a href="#" onClick={(e) => {
            e.preventDefault()
            setPage('handover')
          }}>
            Product Handover
          </a>

          <a href="#" onClick={(e) => {
            e.preventDefault()
            setPage('disputes')
          }}>
            Disputes
          </a>

          {localStorage.getItem('is_staff') === 'true' && (
            <a href="#" onClick={(e) => {
              e.preventDefault()
              setPage('adminDisputes')
            }}>
              Admin Disputes
            </a>
          )}
        </div>

        <div className="navbuttons">
          {localStorage.getItem('access_token') ? (
            <>
              <button
                className="login"
                onClick={() => setPage('profile')}
              >
                Profile
              </button>

              <button
                className="login"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login"
                onClick={() => setPage('login')}
              >
                Login
              </button>

              <button
                className="signup"
                onClick={() => setPage('register')}
              >
                Sign Up ↗
              </button>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-text">
          <div className="tag">✦ SHARE · BORROW · GROW</div>

          <h1>
            Borrow what you need.
            <br />
            <span>Share what you have.</span>
          </h1>

          <p>
            A modern community platform to share items,
            help people and reduce waste together.
          </p>

          <div className="hero-buttons">
            <button
              className="explore"
              onClick={() =>
                document.getElementById('items')?.scrollIntoView({
                  behavior: 'smooth'
                })
              }
            >
              Explore Items ↗
            </button>

            <button
              className="post"
              onClick={() =>
                setPage(
                  localStorage.getItem('access_token') ? 'additem' : 'login'
                )
              }
            >
              ＋ Post an Item
            </button>
          </div>

          <div className="hero-stats">
            <div><strong>♻</strong><span>Share sustainably</span></div>
            <div><strong>♥</strong><span>Help your community</span></div>
          </div>
        </div>

        <div className="hero-art">
          <div className="glow glow-one"></div>
          <div className="glow glow-two"></div>
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>

          <div className="art-box">
            <div className="art-items">
              <span>💻</span>
              <span>🎧</span>
              <span>📚</span>
              <span>🏀</span>
            </div>
            <div className="art-letter">N</div>
          </div>

          <div className="floating f1">📚 Share books</div>
          <div className="floating f2">💻 Borrow tech</div>
          <div className="floating f3">🌱 Less waste</div>
        </div>
      </section>

      <section className="search-section">
        <div className="search-box">
          <span className="search-icon">⌕</span>

          <input
            placeholder="Search for items..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
          />

          <button
            onClick={() =>
              document.getElementById('items')?.scrollIntoView({
                behavior: 'smooth'
              })
            }
          >
            Search ↗
          </button>
        </div>
      </section>

      <section className="category-section">
        <button
          className={`category ${selectedCategory === 'all' ? 'selected' : ''}`}
          onClick={() => {
            setSelectedCategory('all')
            setCurrentPage(1)
          }}
        >
          ✨ All
        </button>

        {categories.map((category) => (
          <button
            className={`category ${
              String(selectedCategory) === String(category.id) ? 'selected' : ''
            }`}
            key={category.id}
            onClick={() => {
              setSelectedCategory(category.id)
              setCurrentPage(1)
            }}
          >
            {(() => {
              const Icon = categoryIcons[category.id] || Blocks
              return <Icon size={18} strokeWidth={1.8} />
            })()}
            {category.name}
          </button>
        ))}
      </section>

      <section className="items-section" id="items">
        <div className="section-heading">
          <div>
            <h2>Popular Items</h2>
            <p>Discover amazing items from your community.</p>
          </div>
        </div>

        {loading && <p>Loading items...</p>}

        {error && <p style={{ color: 'red' }}>{error}</p>}

        {!loading && !error && filteredItems.length === 0 && (
          <p>No items found.</p>
        )}

        <div className="items-grid">
          {currentItems.map((item, index) => {
            const Icon = categoryIcons[item.category] || Blocks

            const categoryName = categories.find(
              (category) => String(category.id) === String(item.category)
            )?.name || 'Category'

            return (
              <ItemCard
                key={item.id}
                item={item}
                index={index}
                categoryName={categoryName}
                Icon={Icon}
                onViewDetails={setSelectedItem}
              />
            )
          })}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </section>

      {selectedItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div
            style={{
              background: 'white',
              color: '#222',
              padding: '30px',
              borderRadius: '20px',
              maxWidth: '450px',
              width: '100%',
              boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
            }}
          >
            <button
              onClick={() => setSelectedItem(null)}
              style={{
                float: 'right',
                border: 'none',
                background: 'transparent',
                fontSize: '24px',
                cursor: 'pointer'
              }}
            >
              ×
            </button>

            <div style={{ textAlign: 'center', margin: '15px' }}>
              {(() => {
                const Icon = categoryIcons[selectedItem.category] || Blocks
                return <Icon size={60} strokeWidth={1.5} />
              })()}
            </div>

            <h2>{selectedItem.name}</h2>

            <p>
              <strong>Category:</strong>{' '}
              {categories.find(
                (category) =>
                  String(category.id) === String(selectedItem.category)
              )?.name || 'Category'}
            </p>

            <p>
              <strong>Condition:</strong> {selectedItem.condition}
            </p>

            <p>
              <strong>Description:</strong>{' '}
              {selectedItem.description || 'No description available.'}
            </p>

            <p>
              <strong>Owner ID:</strong> {selectedItem.owner}
            </p>

            <label>Start Date</label>
            <input
              type="date"
              min={
                new Date().getFullYear() + '-' +
                String(new Date().getMonth() + 1).padStart(2, '0') + '-' +
                String(new Date().getDate()).padStart(2, '0')
              }
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />

            <label>End Date</label>
            <input
              type="date"
              min={
                startDate || (
                  new Date().getFullYear() + '-' +
                  String(new Date().getMonth() + 1).padStart(2, '0') + '-' +
                  String(new Date().getDate()).padStart(2, '0')
                )
              }
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />

            <p>
              <strong>Availability:</strong>{' '}
              {selectedItem.is_available ? 'Available' : 'Unavailable'}
            </p>

            {selectedItem.is_available &&
            selectedItem.owner !== Number(localStorage.getItem('user_id')) ? (
              <button onClick={handleBooking}>
                Borrow This Item
              </button>
            ) : (
              <p>
                {selectedItem.owner === Number(localStorage.getItem('user_id'))
                  ? 'You cannot borrow your own item.'
                  : 'This item is currently unavailable.'}
              </p>
            )}

            {bookingMessage && <p>{bookingMessage}</p>}

            <button
              onClick={() => setSelectedItem(null)}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '15px',
                border: 'none',
                borderRadius: '10px',
                background: '#6c63ff',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <section className="community">
        <div className="community-content">
          <span className="tag">✦ BE PART OF THE CIRCLE</span>
          <h2>Sharing makes our community stronger.</h2>
          <p>Have something you don't use? Share it and make a difference.</p>
        </div>

        <button
          className="community-button"
          onClick={() => setPage('login')}
        >
          Share an Item ↗
        </button>
      </section>

      <footer>
        <div className="logo">
          <span className="logo-icon">N</span> NeedCircle
        </div>

        <p>Share things. Help people. Build community.</p>

        <div className="footer-links">
          <a href="#">About</a>
          <a href="#">Help</a>
          <a href="#">Contact</a>
        </div>

        <small>© 2026 NeedCircle. All rights reserved.</small>
      </footer>
    </div>
  )
}

export default App
