// app/page.js - FIXED VERSION
'use client'
import { useState, useEffect } from 'react';

// Modern Navbar with Glass Morphism
function Navbar({ darkMode, setDarkMode, user, onLogin, onLogout }) {
  const navbarStyle = {
    backgroundColor: darkMode ? 'rgba(26, 26, 26, 0.8)' : 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(20px)',
    padding: '1rem 0',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: darkMode ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease'
  };

  return (
    <nav style={navbarStyle}>
      <div className="container">
        <div style={styles.navContent}>
          <div style={styles.navBrand}>
            <a href="/" style={styles.logo}>
              <span style={styles.logoIcon}>✨</span>
              My Blog
            </a>
          </div>
          
          <div style={styles.navLinks}>
            <a href="/" style={styles.navLink}>
              <span style={styles.navIcon}>🏠</span>
              Home
            </a>
            <a href="/create" style={styles.navLink}>
              <span style={styles.navIcon}>✏️</span>
              Write
            </a>
            <a href="/stats" style={styles.navLink}>
              <span style={styles.navIcon}>📊</span>
              Analytics
            </a>
            
            {user ? (
              <div style={styles.userSection}>
                <div style={styles.userInfo}>
                  <div style={styles.userAvatar}>
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span style={styles.userName}>{user.name}</span>
                </div>
                <button onClick={onLogout} style={styles.authButton}>
                  Logout
                </button>
              </div>
            ) : (
              <button onClick={onLogin} style={styles.authButton}>
                Sign In
              </button>
            )}
            
            <button 
              onClick={() => setDarkMode(!darkMode)}
              style={styles.themeToggle}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

// Modern Search with Advanced Filters
function AdvancedSearch({ onSearch, onFilter, darkMode }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    sortBy: 'newest'
  });

  const categories = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Personal', 'Business', 'Health', 'Finance'];

  const searchStyle = {
    background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1a1a1a)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
    padding: '2rem',
    borderRadius: '20px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
    border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
    marginBottom: '2rem'
  };

  return (
    <div style={searchStyle}>
      <div style={styles.searchHeader}>
        <h3 style={{ color: darkMode ? '#ffffff' : '#2c3e50', margin: 0 }}>Discover Content</h3>
      </div>
      
      <div style={styles.searchGrid}>
        <div style={styles.searchMain}>
          <div style={styles.searchBox}>
            <input
              type="text"
              placeholder="Search articles, topics, authors..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                onSearch(e.target.value);
              }}
              style={styles.searchInput}
            />
            <span style={styles.searchIcon}>🔍</span>
          </div>
        </div>
        
        <div style={styles.filterGrid}>
          <select 
            value={filters.category}
            onChange={(e) => {
              const newFilters = { ...filters, category: e.target.value };
              setFilters(newFilters);
              onFilter(newFilters);
            }}
            style={styles.filterSelect}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select 
            value={filters.sortBy}
            onChange={(e) => {
              const newFilters = { ...filters, sortBy: e.target.value };
              setFilters(newFilters);
              onFilter(newFilters);
            }}
            style={styles.filterSelect}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>
      </div>
      
      <div style={styles.searchActions}>
        <button 
          onClick={() => {
            setSearchTerm('');
            setFilters({ category: '', sortBy: 'newest' });
            onSearch('');
            onFilter({});
          }}
          style={styles.clearButton}
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
}

// Modern Blog Card with Hover Effects
function BlogCard({ blog, darkMode, onBookmark, onLike, isBookmarked, isLiked }) {
  const [isHovered, setIsHovered] = useState(false);

  const cardStyle = {
    background: darkMode ? 'linear-gradient(135deg, #2d2d2d, #1a1a1a)' : 'white',
    borderRadius: '16px',
    padding: '0',
    overflow: 'hidden',
    boxShadow: isHovered 
      ? '0 20px 40px rgba(0,0,0,0.15)' 
      : '0 4px 20px rgba(0,0,0,0.08)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: isHovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
    border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
    cursor: 'pointer'
  };

  return (
    <div 
      style={cardStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => window.location.href = `/blog/${blog.id}`}
    >
      {blog.image && (
        <div style={styles.cardImageContainer}>
          <img 
            src={blog.image} 
            alt={blog.title}
            style={styles.cardImage}
          />
          <div style={styles.cardOverlay}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onBookmark(blog.id);
              }}
              style={styles.cardAction}
            >
              {isBookmarked ? '🔖' : '📑'}
            </button>
          </div>
        </div>
      )}
      
      <div style={styles.cardContent}>
        <div style={styles.cardHeader}>
          <div style={styles.categoryTag}>
            {blog.category}
          </div>
          <div style={styles.cardStats}>
            <span style={styles.stat}>👁️ {blog.views || 0}</span>
            <span style={styles.stat}>💬 {blog.commentCount || 0}</span>
          </div>
        </div>
        
        <h3 style={styles.cardTitle}>{blog.title}</h3>
        
        <p style={styles.cardExcerpt}>
          {blog.excerpt || blog.content.substring(0, 120)}...
        </p>
        
        <div style={styles.cardFooter}>
          <div style={styles.authorInfo}>
            <div style={styles.avatar}>
              {blog.author?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div>
              <div style={styles.authorName}>{blog.author}</div>
              <div style={styles.postDate}>
                {new Date(blog.createdAt).toLocaleDateString()} · {blog.readingTime || 1} min read
              </div>
            </div>
          </div>
          
          <div style={styles.cardActions}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onLike(blog.id);
              }}
              style={{
                ...styles.likeButton,
                color: isLiked ? '#e74c3c' : (darkMode ? '#cccccc' : '#666')
              }}
            >
              {isLiked ? '❤️' : '🤍'} {blog.likes || 0}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Enhanced Blog List with Grid Layout
function ModernBlogList({ darkMode, user }) {
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [likes, setLikes] = useState([]);

  useEffect(() => {
    const savedBlogs = JSON.parse(localStorage.getItem('blogs')) || [];
    setBlogs(savedBlogs);
    setFilteredBlogs(savedBlogs);
    
    const savedBookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
    setBookmarks(savedBookmarks);
    
    const savedLikes = JSON.parse(localStorage.getItem('likes')) || [];
    setLikes(savedLikes);
  }, []);

  useEffect(() => {
    let filtered = blogs;
    
    if (searchTerm) {
      filtered = filtered.filter(blog =>
        blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filters.category) {
      filtered = filtered.filter(blog => blog.category === filters.category);
    }
    
    // Sort logic
    if (filters.sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (filters.sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (filters.sortBy === 'popular') {
      filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
    }
    
    setFilteredBlogs(filtered);
  }, [searchTerm, filters, blogs]);

  const handleBookmark = (blogId) => {
    if (!user) {
      alert('Please sign in to bookmark posts');
      return;
    }
    
    const newBookmarks = bookmarks.includes(blogId)
      ? bookmarks.filter(id => id !== blogId)
      : [...bookmarks, blogId];
    
    setBookmarks(newBookmarks);
    localStorage.setItem('bookmarks', JSON.stringify(newBookmarks));
  };

  const handleLike = (blogId) => {
    if (!user) {
      alert('Please sign in to like posts');
      return;
    }
    
    const newLikes = likes.includes(blogId)
      ? likes.filter(id => id !== blogId)
      : [...likes, blogId];
    
    setLikes(newLikes);
    localStorage.setItem('likes', JSON.stringify(newLikes));
    
    // Update like count in blog
    const updatedBlogs = blogs.map(blog => 
      blog.id === blogId 
        ? { ...blog, likes: (blog.likes || 0) + (likes.includes(blogId) ? -1 : 1) }
        : blog
    );
    
    setBlogs(updatedBlogs);
    localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
  };

  const deleteBlog = (id) => {
    if (confirm('Are you sure you want to delete this blog post?')) {
      const updatedBlogs = blogs.filter(blog => blog.id !== id);
      setBlogs(updatedBlogs);
      setFilteredBlogs(updatedBlogs.filter(blog => 
        filteredBlogs.some(fb => fb.id === blog.id)
      ));
      localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
      
      // Also delete associated comments
      const comments = JSON.parse(localStorage.getItem('comments')) || {};
      delete comments[id];
      localStorage.setItem('comments', JSON.stringify(comments));
    }
  };

  const shareBlog = (blog) => {
    if (navigator.share) {
      navigator.share({
        title: blog.title,
        text: blog.content.substring(0, 100),
        url: window.location.origin + '/blog/' + blog.id,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + '/blog/' + blog.id);
      alert('Link copied to clipboard!');
    }
  };

  if (blogs.length === 0) {
    return (
      <div style={styles.emptyState}>
        <div style={styles.emptyIllustration}>📝</div>
        <h2 style={styles.emptyTitle}>No stories yet</h2>
        <p style={styles.emptyText}>Be the first to share your story with the world</p>
        <a href="/create" style={styles.ctaButton}>
          Start Writing
        </a>
      </div>
    );
  }

  return (
    <div style={styles.blogList}>
      <AdvancedSearch 
        onSearch={setSearchTerm}
        onFilter={setFilters}
        darkMode={darkMode}
      />
      
      <div style={styles.resultsHeader}>
        <h2 style={{ color: darkMode ? '#ffffff' : '#2c3e50' }}>
          Latest Stories
          <span style={styles.resultsCount}> ({filteredBlogs.length})</span>
        </h2>
        <div style={styles.resultsInfo}>
          Showing {filteredBlogs.length} of {blogs.length} posts
        </div>
      </div>

      {filteredBlogs.length === 0 ? (
        <div style={styles.noResults}>
          <div style={styles.noResultsIllustration}>🔍</div>
          <h3>No stories found</h3>
          <p>Try adjusting your search criteria or browse different categories</p>
        </div>
      ) : (
        <div style={styles.masonryGrid}>
          {filteredBlogs.map(blog => (
            <div key={blog.id} style={styles.blogCardWrapper}>
              <BlogCard
                blog={blog}
                darkMode={darkMode}
                onBookmark={handleBookmark}
                onLike={handleLike}
                isBookmarked={bookmarks.includes(blog.id)}
                isLiked={likes.includes(blog.id)}
              />
              <div style={styles.blogActions}>
                <a href={`/blog/${blog.id}`} className="btn btn-primary">Read More</a>
                <a href={`/create?id=${blog.id}`} className="btn btn-secondary">Edit</a>
                <button 
                  onClick={() => shareBlog(blog)}
                  className="btn btn-secondary"
                >
                  Share
                </button>
                <button 
                  onClick={() => deleteBlog(blog.id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Modern Home Page Component
export default function ModernHomePage() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) setDarkMode(JSON.parse(savedTheme));
    
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.body.style.backgroundColor = darkMode ? '#0a0a0a' : '#f8f9fa';
    document.body.style.color = darkMode ? '#ffffff' : '#333333';
  }, [darkMode]);

  const handleLogin = () => {
    const userName = prompt('Enter your name:');
    if (userName) {
      const userData = { name: userName, id: Date.now().toString() };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const mainStyle = {
    minHeight: '100vh',
    background: darkMode 
      ? 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)'
      : 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
    padding: '2rem 0'
  };

  return (
    <>
      <Navbar 
        darkMode={darkMode} 
        setDarkMode={setDarkMode}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />
      
      <main style={mainStyle}>
        <div className="container">
          {/* Hero Section */}
          <section style={styles.heroSection}>
            <div style={styles.heroContent}>
              <h1 style={styles.heroTitle}>
                Welcome to
                <span style={styles.gradientText}> My Blog</span>
              </h1>
              <p style={styles.heroSubtitle}>
                Share your thoughts and experiences with the world
              </p>
              <div style={styles.heroActions}>
                <a href="/create" style={styles.primaryButton}>
                  Start Writing
                </a>
                <a href="#stories" style={styles.secondaryButton}>
                  Explore Stories
                </a>
              </div>
            </div>
          </section>

          <ModernBlogList darkMode={darkMode} user={user} />
        </div>
      </main>
    </>
  );
}

// Modern Styles
const styles = {
  // Navigation
  navContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center'
  },
  logo: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none',
    color: '#667eea',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  logoIcon: {
    fontSize: '1.8rem'
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem'
  },
  navLink: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    transition: 'all 0.3s ease'
  },
  navIcon: {
    fontSize: '1.1rem'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  userAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.9rem'
  },
  userName: {
    fontWeight: '500'
  },
  authButton: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.3s ease'
  },
  themeToggle: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: '8px',
    transition: 'all 0.3s ease'
  },

  // Hero Section
  heroSection: {
    textAlign: 'center',
    padding: '4rem 0',
    marginBottom: '2rem'
  },
  heroContent: {
    maxWidth: '600px',
    margin: '0 auto'
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: 'bold',
    lineHeight: '1.1',
    marginBottom: '1.5rem'
  },
  gradientText: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    color: '#666',
    marginBottom: '2rem',
    lineHeight: '1.6'
  },
  heroActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center'
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '12px',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
  },
  secondaryButton: {
    background: 'transparent',
    color: 'inherit',
    padding: '1rem 2rem',
    borderRadius: '12px',
    textDecoration: 'none',
    fontWeight: '600',
    border: '2px solid currentColor',
    transition: 'all 0.3s ease'
  },

  // Search Styles
  searchHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },
  searchGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  searchMain: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  searchBox: {
    position: 'relative',
    flex: '1'
  },
  searchInput: {
    width: '100%',
    padding: '1rem 3rem 1rem 1.5rem',
    border: '2px solid #e1e8ed',
    borderRadius: '12px',
    fontSize: '1rem',
    background: 'transparent',
    color: 'inherit',
    transition: 'all 0.3s ease'
  },
  searchIcon: {
    position: 'absolute',
    right: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '1.2rem'
  },
  filterGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  filterSelect: {
    padding: '1rem',
    border: '2px solid #e1e8ed',
    borderRadius: '8px',
    fontSize: '0.9rem',
    background: 'transparent',
    color: 'inherit'
  },
  searchActions: {
    display: 'flex',
    justifyContent: 'flex-end'
  },
  clearButton: {
    padding: '0.75rem 1.5rem',
    border: '2px solid #dc3545',
    borderRadius: '25px',
    background: 'transparent',
    color: '#dc3545',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },

  // Blog List
  blogList: {
    marginTop: '2rem'
  },
  resultsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  resultsCount: {
    color: '#667eea',
    fontSize: '1rem'
  },
  resultsInfo: {
    color: '#666',
    fontSize: '0.9rem'
  },
  masonryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '2rem'
  },
  blogCardWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  blogActions: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },

  // Blog Card
  cardImageContainer: {
    position: 'relative',
    height: '200px',
    overflow: 'hidden'
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s ease'
  },
  cardOverlay: {
    position: 'absolute',
    top: '0.5rem',
    right: '0.5rem',
    display: 'flex',
    gap: '0.5rem'
  },
  cardAction: {
    background: 'rgba(0,0,0,0.5)',
    color: 'white',
    border: 'none',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    cursor: 'pointer',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardContent: {
    padding: '1.5rem'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  categoryTag: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: '600'
  },
  cardStats: {
    display: 'flex',
    gap: '0.5rem',
    fontSize: '0.8rem',
    color: '#666'
  },
  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  cardTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    marginBottom: '0.75rem',
    lineHeight: '1.4',
    color: 'inherit'
  },
  cardExcerpt: {
    color: '#666',
    lineHeight: '1.5',
    marginBottom: '1rem',
    fontSize: '0.9rem'
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  authorInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem'
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.8rem'
  },
  authorName: {
    fontWeight: '600',
    fontSize: '0.9rem'
  },
  postDate: {
    fontSize: '0.8rem',
    color: '#666'
  },
  cardActions: {
    display: 'flex',
    gap: '0.5rem'
  },
  likeButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },

  // Empty States
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    borderRadius: '20px',
    margin: '2rem 0'
  },
  emptyIllustration: {
    fontSize: '4rem',
    marginBottom: '1rem'
  },
  emptyTitle: {
    fontSize: '2rem',
    marginBottom: '1rem'
  },
  emptyText: {
    fontSize: '1.1rem',
    marginBottom: '2rem',
    opacity: 0.9
  },
  ctaButton: {
    background: 'rgba(255,255,255,0.2)',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '12px',
    textDecoration: 'none',
    fontWeight: '600',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.3)',
    transition: 'all 0.3s ease'
  },
  noResults: {
    textAlign: 'center',
    padding: '3rem 2rem',
    color: '#666'
  },
  noResultsIllustration: {
    fontSize: '3rem',
    marginBottom: '1rem'
  }
};