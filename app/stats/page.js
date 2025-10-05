 // app/stats/page.js - STATISTICS PAGE
'use client'
import { useState, useEffect } from 'react';

function Navbar({ darkMode, setDarkMode }) {
  return (
    <nav style={{...styles.navbar, ...(darkMode && darkStyles.navbar)}}>
      <div className="container">
        <div style={styles.navContent}>
          <a href="/" style={{...styles.logo, ...(darkMode && darkStyles.logo)}}>My Blog</a>
          <div style={styles.navLinks}>
            <a href="/" style={{...styles.navLink, ...(darkMode && darkStyles.navLink)}}>Home</a>
            <a href="/create" style={{...styles.navLink, ...(darkMode && darkStyles.navLink)}}>Create Post</a>
            <a href="/stats" style={{...styles.navLink, ...(darkMode && darkStyles.navLink)}}>Statistics</a>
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

// Stat Card Component
function StatCard({ title, value, icon, description, trend, darkMode }) {
  return (
    <div style={{...styles.statCard, ...(darkMode && darkStyles.statCard)}}>
      <div style={styles.statHeader}>
        <div style={styles.statIcon}>{icon}</div>
        <div style={styles.statInfo}>
          <h3 style={{...styles.statValue, ...(darkMode && darkStyles.text)}}>{value}</h3>
          <p style={{...styles.statTitle, ...(darkMode && darkStyles.text)}}>{title}</p>
        </div>
      </div>
      <p style={{...styles.statDescription, ...(darkMode && darkStyles.text)}}>{description}</p>
      {trend && (
        <div style={{
          ...styles.trend,
          ...(trend > 0 ? styles.trendUp : styles.trendDown)
        }}>
          {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

export default function Statistics() {
  const [darkMode, setDarkMode] = useState(false);
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    averageReadingTime: 0,
    mostPopularPost: null,
    categoryDistribution: {},
    monthlyStats: []
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) setDarkMode(JSON.parse(savedTheme));
    calculateStats();
  }, []);

  const calculateStats = () => {
    const blogs = JSON.parse(localStorage.getItem('blogs')) || [];
    const comments = JSON.parse(localStorage.getItem('comments')) || {};

    // Basic stats
    const totalPosts = blogs.length;
    const totalViews = blogs.reduce((sum, blog) => sum + (blog.views || 0), 0);
    const totalLikes = blogs.reduce((sum, blog) => sum + (blog.likes || 0), 0);
    
    // Total comments
    let totalComments = 0;
    Object.values(comments).forEach(blogComments => {
      totalComments += blogComments.length;
      blogComments.forEach(comment => {
        totalComments += (comment.replies || []).length;
      });
    });

    // Average reading time
    const averageReadingTime = blogs.length > 0 
      ? Math.round(blogs.reduce((sum, blog) => sum + (blog.readingTime || 0), 0) / blogs.length)
      : 0;

    // Most popular post
    const mostPopularPost = blogs.length > 0 
      ? blogs.reduce((max, blog) => (blog.views || 0) > (max.views || 0) ? blog : max)
      : null;

    // Category distribution
    const categoryDistribution = {};
    blogs.forEach(blog => {
      const category = blog.category || 'Uncategorized';
      categoryDistribution[category] = (categoryDistribution[category] || 0) + 1;
    });

    // Monthly stats (last 6 months)
    const monthlyStats = calculateMonthlyStats(blogs);

    setStats({
      totalPosts,
      totalViews,
      totalLikes,
      totalComments,
      averageReadingTime,
      mostPopularPost,
      categoryDistribution,
      monthlyStats
    });
  };

  const calculateMonthlyStats = (blogs) => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('en', { month: 'short', year: 'numeric' });
      
      const monthBlogs = blogs.filter(blog => {
        const blogDate = new Date(blog.createdAt);
        return blogDate.getMonth() === date.getMonth() && 
               blogDate.getFullYear() === date.getFullYear();
      });

      months.push({
        month: monthKey,
        posts: monthBlogs.length,
        views: monthBlogs.reduce((sum, blog) => sum + (blog.views || 0), 0),
        likes: monthBlogs.reduce((sum, blog) => sum + (blog.likes || 0), 0)
      });
    }

    return months;
  };

  const exportStats = () => {
    const statsContent = `
# Blog Statistics Report

Generated on: ${new Date().toLocaleDateString()}

## Overview
- Total Posts: ${stats.totalPosts}
- Total Views: ${stats.totalViews}
- Total Likes: ${stats.totalLikes}
- Total Comments: ${stats.totalComments}
- Average Reading Time: ${stats.averageReadingTime} minutes

## Most Popular Post
${stats.mostPopularPost ? `
Title: ${stats.mostPopularPost.title}
Views: ${stats.mostPopularPost.views || 0}
Likes: ${stats.mostPopularPost.likes || 0}
Comments: ${stats.mostPopularPost.commentCount || 0}
` : 'No posts available'}

## Category Distribution
${Object.entries(stats.categoryDistribution).map(([category, count]) => 
  `- ${category}: ${count} posts`
).join('\n')}

## Monthly Performance (Last 6 Months)
${stats.monthlyStats.map(month => 
  `- ${month.month}: ${month.posts} posts, ${month.views} views, ${month.likes} likes`
).join('\n')}
    `.trim();

    const blob = new Blob([statsContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog-statistics-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
      <div style={{...styles.container, ...(darkMode && darkStyles.container)}}>
        <div style={styles.header}>
          <h1 style={{...styles.title, ...(darkMode && darkStyles.text)}}>Blog Statistics</h1>
          <p style={{...styles.subtitle, ...(darkMode && darkStyles.text)}}>
            Comprehensive analytics for your blogging journey
          </p>
          <button onClick={exportStats} className="btn btn-primary">
            📊 Export Report
          </button>
        </div>

        {/* Overview Stats */}
        <div style={styles.statsGrid}>
          <StatCard
            title="Total Posts"
            value={stats.totalPosts}
            icon="📝"
            description="All published blog posts"
            darkMode={darkMode}
          />
          <StatCard
            title="Total Views"
            value={stats.totalViews}
            icon="👁️"
            description="Combined views across all posts"
            darkMode={darkMode}
          />
          <StatCard
            title="Total Likes"
            value={stats.totalLikes}
            icon="❤️"
            description="Total likes received"
            darkMode={darkMode}
          />
          <StatCard
            title="Total Comments"
            value={stats.totalComments}
            icon="💬"
            description="Comments and replies"
            darkMode={darkMode}
          />
          <StatCard
            title="Avg Reading Time"
            value={`${stats.averageReadingTime}m`}
            icon="⏱️"
            description="Average time to read posts"
            darkMode={darkMode}
          />
          <StatCard
            title="Engagement Rate"
            value={`${stats.totalPosts > 0 ? Math.round((stats.totalLikes + stats.totalComments) / stats.totalPosts) : 0}`}
            icon="📈"
            description="Interactions per post"
            darkMode={darkMode}
          />
        </div>

        {/* Most Popular Post */}
        {stats.mostPopularPost && (
          <div style={{...styles.section, ...(darkMode && darkStyles.section)}}>
            <h2 style={{...styles.sectionTitle, ...(darkMode && darkStyles.text)}}>
              🏆 Most Popular Post
            </h2>
            <div style={{...styles.popularPost, ...(darkMode && darkStyles.popularPost)}}>
              <h3 style={{...styles.popularTitle, ...(darkMode && darkStyles.text)}}>
                {stats.mostPopularPost.title}
              </h3>
              <div style={styles.popularStats}>
                <span style={styles.popularStat}>👁️ {stats.mostPopularPost.views || 0} views</span>
                <span style={styles.popularStat}>❤️ {stats.mostPopularPost.likes || 0} likes</span>
                <span style={styles.popularStat}>💬 {stats.mostPopularPost.commentCount || 0} comments</span>
                <span style={styles.popularStat}>📅 {new Date(stats.mostPopularPost.createdAt).toLocaleDateString()}</span>
              </div>
              <a 
                href={`/blog/${stats.mostPopularPost.id}`}
                className="btn btn-primary"
              >
                Read Post
              </a>
            </div>
          </div>
        )}

        {/* Category Distribution */}
        <div style={{...styles.section, ...(darkMode && darkStyles.section)}}>
          <h2 style={{...styles.sectionTitle, ...(darkMode && darkStyles.text)}}>
            📊 Category Distribution
          </h2>
          <div style={styles.categories}>
            {Object.entries(stats.categoryDistribution).map(([category, count]) => (
              <div key={category} style={styles.categoryItem}>
                <span style={styles.categoryName}>{category}</span>
                <div style={styles.categoryBar}>
                  <div 
                    style={{
                      ...styles.categoryFill,
                      width: `${(count / stats.totalPosts) * 100}%`
                    }}
                  />
                </div>
                <span style={styles.categoryCount}>{count} posts</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Performance */}
        <div style={{...styles.section, ...(darkMode && darkStyles.section)}}>
          <h2 style={{...styles.sectionTitle, ...(darkMode && darkStyles.text)}}>
            📅 Monthly Performance
          </h2>
          <div style={styles.monthlyGrid}>
            {stats.monthlyStats.map((month, index) => (
              <div key={index} style={{...styles.monthCard, ...(darkMode && darkStyles.monthCard)}}>
                <h4 style={{...styles.monthName, ...(darkMode && darkStyles.text)}}>{month.month}</h4>
                <div style={styles.monthStats}>
                  <span style={styles.monthStat}>📝 {month.posts}</span>
                  <span style={styles.monthStat}>👁️ {month.views}</span>
                  <span style={styles.monthStat}>❤️ {month.likes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f4f4f4',
    padding: '2rem 0'
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem'
  },
  title: {
    fontSize: '3rem',
    color: '#2c3e50',
    marginBottom: '1rem'
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#7f8c8d',
    marginBottom: '2rem'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem',
    marginBottom: '3rem'
  },
  statCard: {
    background: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  statHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem'
  },
  statIcon: {
    fontSize: '2rem'
  },
  statInfo: {
    flex: '1'
  },
  statValue: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#2c3e50',
    margin: '0'
  },
  statTitle: {
    fontSize: '1rem',
    color: '#7f8c8d',
    margin: '0'
  },
  statDescription: {
    color: '#666',
    marginBottom: '1rem'
  },
  trend: {
    display: 'inline-block',
    padding: '0.25rem 0.5rem',
    borderRadius: '15px',
    fontSize: '0.8rem',
    fontWeight: 'bold'
  },
  trendUp: {
    background: '#d4edda',
    color: '#155724'
  },
  trendDown: {
    background: '#f8d7da',
    color: '#721c24'
  },
  section: {
    background: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '2rem'
  },
  sectionTitle: {
    color: '#2c3e50',
    marginBottom: '1.5rem',
    fontSize: '1.5rem'
  },
  popularPost: {
    textAlign: 'center',
    padding: '2rem',
    border: '2px dashed #007bff',
    borderRadius: '10px'
  },
  popularTitle: {
    color: '#2c3e50',
    fontSize: '1.5rem',
    marginBottom: '1rem'
  },
  popularStats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap'
  },
  popularStat: {
    color: '#666',
    fontSize: '0.9rem'
  },
  categories: {
    spaceY: '1rem'
  },
  categoryItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem'
  },
  categoryName: {
    minWidth: '100px',
    fontWeight: 'bold',
    color: '#2c3e50'
  },
  categoryBar: {
    flex: '1',
    height: '20px',
    background: '#e1e8ed',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  categoryFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #007bff, #0056b3)',
    transition: 'width 0.3s ease'
  },
  categoryCount: {
    minWidth: '80px',
    textAlign: 'right',
    color: '#666'
  },
  monthlyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem'
  },
  monthCard: {
    background: '#f8f9fa',
    padding: '1.5rem',
    borderRadius: '8px',
    textAlign: 'center'
  },
  monthName: {
    color: '#2c3e50',
    marginBottom: '1rem',
    fontSize: '1rem'
  },
  monthStats: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  monthStat: {
    color: '#666',
    fontSize: '0.9rem'
  },
  navbar: {
    backgroundColor: '#2c3e50',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  },
  navContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none'
  },
  navLinks: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center'
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    transition: 'background-color 0.3s'
  },
  themeToggle: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '0.5rem'
  }
};

const darkStyles = {
  container: {
    backgroundColor: '#1a1a1a'
  },
  text: {
    color: '#ffffff'
  },
  statCard: {
    background: '#2d2d2d',
    border: '1px solid #444'
  },
  section: {
    background: '#2d2d2d',
    border: '1px solid #444'
  },
  popularPost: {
    borderColor: '#007bff'
  },
  monthCard: {
    background: '#1a1a1a',
    border: '1px solid #444'
  },
  navbar: {
    backgroundColor: '#1a1a1a',
    borderBottom: '1px solid #333'
  },
  logo: {
    color: '#ffffff'
  },
  navLink: {
    color: '#ffffff'
  }
};